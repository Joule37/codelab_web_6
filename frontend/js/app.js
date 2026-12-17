import { apiFetch } from './api.js';

const listEl = document.querySelector('#book-list');
const statusEl = document.querySelector('#status-message');
const countEl = document.querySelector('#book-count');
const apiStatus = document.querySelector('#api-status');
const refreshBtn = document.querySelector('#refresh-btn');
const loginArea = document.querySelector('#login-area');
const adminArea = document.querySelector('#admin-area');
const loginForm = document.querySelector('#login-form');
const bookForm = document.querySelector('#book-form');

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('error', isError);
}

async function loadBooks() {
  refreshBtn.disabled = true;
  setStatus('Memuat katalog buku...');
  listEl.innerHTML = '';
  try {
    const result = await apiFetch('/books');
    const books = result.data ?? [];
    countEl.textContent = `(${result.meta?.total ?? books.length} buku)`;
    apiStatus.textContent = 'API terhubung';
    apiStatus.previousElementSibling.style.background = '#36a269';

    if (!books.length) {
      setStatus('Belum ada buku di katalog. Tambahkan buku melalui akses admin.');
      return;
    }
    listEl.innerHTML = books.map((book, index) => `
      <article class="book-card">
        <div>
          <div class="book-top"><span class="book-index">KOLEKSI / ${String(index + 1).padStart(2, '0')}</span>
          <span class="availability ${book.is_available ? '' : 'borrowed'}">${book.is_available ? 'Tersedia' : 'Dipinjam'}</span></div>
          <h3>${escapeHtml(book.title)}</h3>
          <p>${escapeHtml(book.author)}</p>
        </div>
        <div class="book-bottom">
          <span class="book-index">ID #${book.id}</span>
          ${localStorage.getItem('token') ? `<button class="delete-button" data-delete="${book.id}" type="button">Hapus ×</button>` : ''}
        </div>
      </article>`).join('');
    setStatus('');
  } catch (error) {
    apiStatus.textContent = 'API tidak terhubung';
    apiStatus.previousElementSibling.style.background = '#d04444';
    setStatus(`${error.message} Periksa server Laravel dan konfigurasi CORS.`, true);
  } finally {
    refreshBtn.disabled = false;
  }
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[char]);
}

function showFieldErrors(errors = {}) {
  document.querySelectorAll('[data-error]').forEach(el => { el.textContent = ''; });
  Object.entries(errors).forEach(([field, messages]) => {
    const target = document.querySelector(`[data-error="${field}"]`);
    if (target) target.textContent = messages[0];
  });
}

function updateAuthView() {
  const loggedIn = Boolean(localStorage.getItem('token'));
  loginArea.hidden = loggedIn;
  adminArea.hidden = !loggedIn;
  if (loggedIn) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    document.querySelector('#admin-name').textContent = `Login sebagai ${user.name || user.email || 'admin'} (${user.role || 'akun'})`;
  }
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  const button = loginForm.querySelector('button');
  const errorEl = document.querySelector('#login-error');
  button.disabled = true;
  button.textContent = 'Memeriksa...';
  errorEl.textContent = '';
  try {
    const data = Object.fromEntries(new FormData(loginForm));
    const result = await apiFetch('/auth/login', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    if (result.user?.role !== 'admin') throw new Error('Akun ini bukan admin. Gunakan akun dengan role admin.');
    localStorage.setItem('token', result.token);
    localStorage.setItem('user', JSON.stringify(result.user));
    loginForm.reset();
    updateAuthView();
    await loadBooks();
  } catch (error) {
    errorEl.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = 'Login admin';
  }
});

bookForm.addEventListener('submit', async event => {
  event.preventDefault();
  showFieldErrors();
  const button = bookForm.querySelector('button');
  const feedback = document.querySelector('#form-feedback');
  button.disabled = true;
  button.textContent = 'Menyimpan...';
  feedback.textContent = '';
  feedback.classList.remove('error');
  try {
    const payload = Object.fromEntries(new FormData(bookForm));
    await apiFetch('/books', { method: 'POST', body: JSON.stringify(payload) });
    bookForm.reset();
    feedback.textContent = 'Buku berhasil ditambahkan.';
    await loadBooks();
  } catch (error) {
    if (error.status === 422) {
      showFieldErrors(error.body?.errors || {});
      feedback.textContent = 'Periksa kembali data yang dimasukkan.';
    } else if (error.status === 403) {
      feedback.textContent = 'Akses ditolak. Pastikan akun memiliki role admin.';
    } else {
      feedback.textContent = error.message;
    }
    feedback.classList.add('error');
  } finally {
    button.disabled = false;
    button.textContent = '＋ Tambahkan buku';
  }
});

listEl.addEventListener('click', async event => {
  const button = event.target.closest('[data-delete]');
  if (!button) return;
  const bookId = button.dataset.delete;
  if (!confirm('Yakin ingin menghapus buku ini? Tindakan ini tidak dapat dibatalkan.')) return;
  button.disabled = true;
  try {
    await apiFetch(`/books/${bookId}`, { method: 'DELETE' });
    await loadBooks();
  } catch (error) {
    alert(error.status === 403 ? 'Akses ditolak. Hanya admin yang dapat menghapus buku.' : error.message);
    button.disabled = false;
  }
});

document.querySelector('#logout-btn').addEventListener('click', async () => {
  try { await apiFetch('/auth/logout', { method: 'POST' }); }
  catch (error) { console.warn(error.message); }
  finally {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthView();
    await loadBooks();
  }
});

window.addEventListener('session-expired', () => {
  updateAuthView();
  alert('Sesi berakhir. Silakan login kembali.');
});
refreshBtn.addEventListener('click', loadBooks);
updateAuthView();
loadBooks();
