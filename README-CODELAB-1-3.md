# CODELAB WEB — Implementasi Codelab 1–3 Modul 5

Project ini melanjutkan API perpustakaan dari project yang diberikan dan menerapkan:
1. **Codelab 1 — JWT Authentication:** register, login, me, logout.
2. **Codelab 2 — Middleware & protected route:** route publik dan route yang membutuhkan Bearer Token.
3. **Codelab 3 — RBAC:** role `user` (default) dan `admin`, middleware `role`, serta akun admin melalui seeder.

## Persiapan setelah mengekstrak ZIP

Project awal menggunakan Laravel 12. Folder `vendor`, `node_modules`, dan file `.env` lokal tidak disertakan agar ZIP lebih ringan dan tidak membagikan konfigurasi lokal/rahasia.

```bash
cd CODELAB-4-WEB-main
cp .env.example .env
composer update php-open-source-saver/jwt-auth -W
php artisan key:generate
php artisan jwt:secret
```

Atur database di `.env` (project awal memakai SQLite). Pastikan file database SQLite tersedia bila menggunakan SQLite, lalu jalankan:

```bash
php artisan migrate
php artisan db:seed
php artisan serve
```

Jika ingin menggunakan nilai admin sendiri, ubah `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` di `.env` sebelum menjalankan `php artisan db:seed`.

**Akun admin lokal default (wajib diganti untuk penggunaan nyata):**
- Email: `admin@example.com`
- Password: `password`

Pendaftaran melalui `/api/auth/register` selalu menghasilkan role `user`. Field `role` yang dikirim saat register diabaikan; role admin hanya dibuat melalui seeder.

## Aturan akses endpoint

| Endpoint | Akses |
|---|---|
| `POST /api/auth/register` | Public |
| `POST /api/auth/login` | Public |
| `GET /api/books`, `GET /api/books/{book}` | Public |
| `GET /api/auth/me`, `POST /api/auth/logout` | Login (user/admin) |
| `POST/PUT/PATCH/DELETE /api/books` | Admin |
| `GET/POST/PUT/PATCH/DELETE /api/members` | Admin |
| `POST /api/members/{member}/borrow-book` | Login (user/admin) |
| `PATCH /api/members/{member}/return-book/{book}` | Login (user/admin) |

Penentuan RBAC untuk resource perpustakaan: data member dan pengelolaan katalog buku dibatasi untuk admin. Peminjaman/pengembalian dapat dilakukan oleh pengguna yang sudah login.

## Uji dengan Postman

Gunakan header `Accept: application/json` untuk semua request.

### 1. Register user
`POST http://127.0.0.1:8000/api/auth/register`

```json
{
  "name": "User Demo",
  "email": "user@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

### 2. Login user/admin
`POST http://127.0.0.1:8000/api/auth/login`

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Salin `token` dari respons. Untuk endpoint protected, tambahkan:
`Authorization: Bearer <token>`

### 3. Cek profil dan logout
- `GET /api/auth/me` — dengan Bearer Token.
- `POST /api/auth/logout` — dengan Bearer Token.
- Ulangi `GET /api/auth/me` menggunakan token yang sudah logout; seharusnya ditolak (401).

### 4. Uji RBAC
- Login sebagai `admin@example.com` lalu coba `POST /api/books`; harus berhasil.
- Login sebagai user biasa lalu coba `POST /api/books`; harus ditolak (403 Forbidden).
- Coba `GET /api/books` tanpa token; harus tetap berhasil.

## Catatan implementasi

- Model `User` mengimplementasikan `JWTSubject` dan `role` tidak dimasukkan ke `$fillable`.
- Middleware `auth:api` dijalankan sebelum middleware `role`.
- `CheckRole` mengembalikan HTTP 403 untuk pengguna yang sudah login tetapi tidak memiliki role yang diizinkan.
- Password otomatis di-hash melalui cast `hashed` pada model `User`.
