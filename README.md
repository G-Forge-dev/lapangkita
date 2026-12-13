# LapangKita

LapangKita adalah aplikasi pemesanan fasilitas olahraga dan ruang meeting: pengguna memilih lapangan atau ruang, memesan slot per jam pada tanggal tertentu, lalu menunggu konfirmasi admin. Halaman publik menampilkan landing page dan jadwal fasilitas; untuk memesan, pengguna masuk ke akun. Setiap booking dijaga oleh transaksi database dan row lock sehingga dua orang tidak bisa mengambil slot yang sama, sementara setiap perubahan status dikirim lewat email antrean.

**Live demo:** https://lapangkita.onrender.com
**Akun demo:** `admin@lapangkita.test` / `password` (admin) · `user@lapangkita.test` / `password` (user)

## Screenshot

Screenshot diambil pada viewport desktop 1280px.

| Landing page publik |
| --- |
| ![Landing page](docs/screenshots/landing.png) |

| Daftar fasilitas | Jadwal harian + form booking |
| --- | --- |
| ![Daftar fasilitas](docs/screenshots/facilities.png) | ![Jadwal harian](docs/screenshots/schedule.png) |

| Dashboard admin |
| --- |
| ![Dashboard admin](docs/screenshots/admin.png) |

## Fitur

- Landing page publik dengan hero, fasilitas pilihan, alur pemesanan, dan CTA.
- Daftar fasilitas dan jadwal harian per jam bisa dilihat tanpa login; booking memerlukan akun.
- Filter tipe fasilitas pada halaman daftar.
- Booking slot per jam dengan durasi maksimal 4 jam, validasi jam buka/tutup, tanggal, dan jam lampau (WIB).
- Anti double-booking memakai `DB::transaction()` + `lockForUpdate()`; status `pending` dan `confirmed` sama-sama mengunci slot.
- Alur status terkontrol: `pending → confirmed | cancelled`, `confirmed → cancelled`. Slot bebas lagi setelah dibatalkan.
- Riwayat booking milik sendiri, pembatalan dengan dialog konfirmasi.
- Dashboard admin: booking menunggu konfirmasi, filter semua booking, konfirmasi/pembatalan.
- CRUD fasilitas dengan guard: fasilitas yang masih punya booking aktif di masa depan tidak bisa dihapus, bisa dinonaktifkan.
- Middleware role `role:admin`; user biasa yang membuka area admin mendapat 403.
- Email notifikasi berbahasa Indonesia via queue (`BookingCreated`, `BookingConfirmed`, `BookingCancelled`).
- Responsive di 360px, 768px, dan 1280px; semua UI berbahasa Indonesia.

## Stack

Laravel 13 · Inertia 3 + React 19 (TypeScript) · Wayfinder · shadcn/ui · Tailwind CSS 4 · SQLite (development) / Neon PostgreSQL (production) · Brevo API/SMTP (production) · queue driver `database`.

## Menjalankan Lokal

Prasyarat: PHP 8.3+, Composer, Node.js 22+, dan SQLite.

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm install
npm run build
composer run dev
```

`composer run dev` menjalankan server, Vite, dan queue listener. Jika queue tidak ikut berjalan, buka terminal kedua:

```bash
php artisan queue:work
```

Untuk sekadar mencoba alur tanpa worker email, set `QUEUE_CONNECTION=sync` di `.env`.

Seeder aman dijalankan berulang (`php artisan db:seed --force`) karena berhenti jika data fasilitas sudah ada. Data booking demo memakai tanggal relatif (`besok`/`kemarin`) agar demo selalu hidup.

### Akun Demo

| Peran | Email | Password |
| --- | --- | --- |
| Admin | `admin@lapangkita.test` | `password` |
| User | `user@lapangkita.test` | `password` |

## Test

```bash
composer test          # Pint + Larastan + Pest
npm run types:check    # tsc --noEmit
npm run check          # format + lint + type check frontend
```

Test mencakup anti double-booking (termasuk kasus menempel di ujung), aturan jam, pembebasan slot setelah cancel, otorisasi role, transisi status, queue email, guard hapus fasilitas, dan halaman Inertia utama.

Pengujian otomatis end-to-end memakai Playwright — 12 test case UI untuk fitur auth, fasilitas & jadwal, booking, dan admin — ada di `tests/e2e` dengan rancangan test case lengkap di `docs/test-cases.md`. Jalankan dengan `npm run test:e2e`; petunjuk lengkap ada di `tests/e2e/README.md`.

## Deploy: Render + Neon + Brevo

1. Push repo ke GitHub, lalu buat Web Service di Render dari `render.yaml` (runtime Docker, region Singapore, free plan). `render.yaml` juga bisa diimpor lewat Blueprint.
2. Buat project di Neon, salin connection string PostgreSQL, dan tambahkan `?sslmode=require` bila belum ada.
3. Di Brevo, validasi alamat pengirim lalu buat SMTP key.
4. Isi environment variable berikut di Render:

| Key | Value |
| --- | --- |
| `APP_KEY` | hasil `php artisan key:generate --show` |
| `APP_ENV` / `APP_DEBUG` | `production` / `false` |
| `APP_URL` | `https://<nama-service>.onrender.com` |
| `APP_LOCALE` / `APP_TIMEZONE` | `id` / `Asia/Jakarta` |
| `DB_CONNECTION` / `DATABASE_URL` | `pgsql` / connection string Neon |
| `QUEUE_CONNECTION` | `database` |
| `MAIL_MAILER` | `brevo` (transport API) atau `smtp` bila memakai SMTP relay |
| `BREVO_API_KEY` | API key Brevo untuk transport `brevo` |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_USERNAME` / `MAIL_PASSWORD` | hanya bila memakai `MAIL_MAILER=smtp` |
| `MAIL_FROM_ADDRESS` / `MAIL_FROM_NAME` | alamat ter-validasi di Brevo / `LapangKita` |
| `CACHE_STORE` | `file` pada deployment ini (Neon pooler + transaksi cache database tidak stabil) |

Container Docker memakai NGINX + PHP-FPM dengan `pdo_pgsql`, listen ke `$PORT`, membangun asset di stage terpisah, dan Supervisor menjalankan NGINX, PHP-FPM, serta `queue:work --sleep=3 --tries=3`. Startup menjalankan migrasi dan seeder idempoten sebelum aplikasi menerima request.

Production saat ini memakai koneksi **direct** Neon (bukan pooler) dan transport email **Brevo API** (`App\Mail\Transport\BrevoApiTransport`) karena SMTP key belum tersedia saat deploy. Keduanya tetap kompatibel dengan konfigurasi SMTP/PRD bila kredensial SMTP ditambahkan nanti.

### Batasan free tier

- Render free tier akan tidur setelah tidak ada traffic. Queue worker ikut tidur, sehingga email bisa tertunda sampai service dibangunkan.
- Neon free tier bisa autosuspend; request pertama setelah idle terasa lebih lambat (cold start).
- Brevo free tier dibatasi 300 email/hari.
- Email development memakai `MAIL_MAILER=log`; production memakai transport Brevo API (`MAIL_MAILER=brevo` + `BREVO_API_KEY`). SMTP tetap bisa dipakai dengan mengganti env mailer.

## Kredit Foto

Foto fasilitas memakai gambar dari [Unsplash](https://unsplash.com) dan disimpan lokal di `public/images/` agar tidak bergantung pada layanan gambar eksternal saat runtime.
