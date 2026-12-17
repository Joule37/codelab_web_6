# Modul 6 — Integrasi Frontend REST API Perpustakaan

Frontend JavaScript murni berada di folder `frontend/` dan terhubung ke backend Laravel pada repository ini.

## Menjalankan aplikasi

1. Jalankan MySQL melalui XAMPP.
2. Buka terminal di root project Laravel, lalu jalankan:

   ```bash
   php artisan serve
   ```

   Backend tersedia di `http://127.0.0.1:8000`.

3. Jalankan frontend melalui VS Code Live Server. Buka `frontend/index.html`, klik kanan, lalu pilih **Open with Live Server**. Umumnya frontend berjalan di `http://127.0.0.1:5500`.
4. Jika alamat backend berbeda, ubah satu konfigurasi di `frontend/js/config.js` pada konstanta `API_BASE_URL`.
5. Pastikan konfigurasi CORS pada `config/cors.php` mengizinkan origin frontend. Setelah mengubah konfigurasi Laravel jalankan:

   ```bash
   php artisan config:clear
   ```

## Fitur yang diimplementasikan

- GET `/api/books`: katalog dari database, status loading, dan pesan error.
- POST `/api/books`: tambah buku, token JWT otomatis melalui `apiFetch`, dan validasi 422 per field.
- DELETE `/api/books/{id}`: tombol hapus dengan konfirmasi sebelum request.
- Login admin melalui POST `/api/auth/login`, menyimpan token JWT di `localStorage`.
- Logout melalui POST `/api/auth/logout`, kemudian menghapus token dan data user.
- Semua request katalog/tambah/hapus/logout menggunakan fungsi terpusat `apiFetch()` di `frontend/js/api.js`.

## Akun admin lokal

Seeder project menyediakan akun admin dari environment variable berikut:

```env
ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=password
```

Jika database belum memiliki akun admin, pastikan migrasi dan seeder sudah dijalankan:

```bash
php artisan migrate --seed
```

Sesuaikan kredensial dengan nilai `ADMIN_EMAIL` dan `ADMIN_PASSWORD` pada `.env`. Jangan gunakan password contoh untuk deployment/public server.

## Endpoint yang dipakai

| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Login admin dan memperoleh JWT |
| POST | `/api/auth/logout` | Bearer token | Logout |
| GET | `/api/books` | Public | Mengambil katalog buku |
| POST | `/api/books` | Bearer token, role admin | Menambahkan buku (`title`, `author`) |
| DELETE | `/api/books/{id}` | Bearer token, role admin | Menghapus buku |

## Troubleshooting

- `Failed to fetch`: pastikan `php artisan serve` masih berjalan dan URL di `frontend/js/config.js` benar.
- CORS error: pastikan alamat Live Server tercantum pada `config/cors.php`, lalu jalankan `php artisan config:clear`.
- 401: token belum ada atau kedaluwarsa; login kembali.
- 403: akun berhasil login tetapi role bukan `admin`.
- Validasi 422: periksa pesan yang tampil di bawah input judul atau penulis.
