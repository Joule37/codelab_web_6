import { API_BASE_URL } from './config.js';

// Semua request ke backend melewati fungsi terpusat ini.
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };

  if (!(options.body instanceof FormData) && options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('session-expired'));
    throw Object.assign(new Error('Sesi berakhir. Silakan login kembali.'), { status: 401 });
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw Object.assign(new Error(body.message || 'Terjadi kesalahan pada server.'), {
      status: response.status,
      body,
    });
  }

  if (response.status === 204) return null;
  return response.json();
}
