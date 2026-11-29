# PRD — LapangKita: Booking Lapangan & Ruang

**Versi:** 2.0 · **Status:** siap dibangun
**Template terverifikasi:** repo `laravel/react-starter-kit` di `/home/owner/dev/projects/lapangkita` — Laravel 13, Inertia 3, React 19, TypeScript, **Wayfinder**, shadcn/ui (radix + lucide), sonner, Fortify, Pest/Pint/Larastan/Boost, SQLite default.
**Posisi:** projek #3 dari 5 projek portofolio Laravel. Level: sedang.
**Skill yang didemonstrasikan:** logika bisnis + transaksi database (anti double-booking), middleware role, queue, mail asli di produksi.

---

## 1. Ringkasan

LapangKita adalah aplikasi pemesanan fasilitas (lapangan futsal, lapangan basket, ruang rapat, aula). User memesan slot per jam pada tanggal tertentu; sistem **menjamin tidak ada dua booking yang bertabrakan**, termasuk saat dua user menekan tombol hampir bersamaan. Booking menunggu konfirmasi admin, punya riwayat dan status, dan setiap perubahan mengirim email notifikasi via queue.

Target penikmat: recruiter junior/mid Laravel. Aplikasi live di Render, database Neon, email via Brevo, akun demo tersedia.

## 2. Instruksi untuk AI Agent

- Repo **sudah ada** — jangan membuat ulang, jangan memasang dependency baru tanpa persetujuan (PRD ini **tidak butuh dependency baru sama sekali**).
- **Ikuti `AGENTS.md` repo**: aktifkan skill `inertia-react-development` saat bekerja di sisi React; `search-docs` sebelum memakai API spesifik versi (Inertia 3 baru — jangan mengarang sintaks); `vendor/bin/pint --dirty --format agent` setelah edit PHP; test via `composer test`; **`npm run types:check` (`tsc --noEmit`) harus bersih**.
- Halaman React di `resources/js/pages`, penamaan page ikuti konvensi repo (kit ini memakai lowercase, mis. `welcome`). Route di front-end via **fungsi Wayfinder** dari `@/routes/` dan `@/actions/`, bukan URL hard-coded.
- Komponen UI: pakai **shadcn/ui** bawaan (Dialog, AlertDialog, Select, Badge, dsb.) + ikon lucide-react; toast pakai **sonner**. Input tanggal pakai **native `<input type="date">`** — jangan menambah library calendar.
- Auth **sudah berfungsi** (Fortify + halaman React + passkeys bawaan — biarkan passkeys apa adanya, bukan scope PRD). Tugasmu: nonaktifkan **email verification** (tanpa verifikasi, register langsung bisa login untuk demo), hapus page/route `welcome` + `dashboard` bawaan, terjemahkan halaman auth ke Bahasa Indonesia.
- Set `.env`: `APP_NAME=LapangKita`, `APP_LOCALE=id`, `APP_FAKER_LOCALE=id_ID`, **tambah `APP_TIMEZONE=Asia/Jakarta`** (belum ada di `.env` bawaan — aplikasi ini sensitif waktu; logika "slot lampau" bergantung pada timezone yang benar).
- Semua UI dalam **Bahasa Indonesia**.
- **Jangan menambah fitur di luar scope** (bagian 17).
- Keputusan ambigu besar → tanya pemilik; hal kecil → putuskan sendiri dan catat di commit message.

## 3. Stack Teknologi (terkunci, semuanya sudah terpasang)

| Komponen | Keputusan |
|---|---|
| Backend | Laravel 13 (PHP 8.3+) — sesuai repo |
| Auth | Fortify (bawaan), email verification dimatikan, passkeys dibiarkan apa adanya |
| Frontend | **Inertia 3 + React 19 + TypeScript** — halaman di `resources/js/pages` |
| Route typed | **Wayfinder** (`@/routes/`, `@/actions/`) |
| Komponen UI | **shadcn/ui** (radix + lucide) + Tailwind 4 |
| Toast | sonner (bawaan repo) |
| DB development | **SQLite** (default repo) |
| DB produksi | **Neon PostgreSQL** (free tier) |
| Queue | `database` driver (default repo); worker jalan di container yang sama via **supervisor** |
| Mail dev | `MAIL_MAILER=log` (default repo — pertahankan untuk development) |
| Mail produksi | **Brevo** via SMTP (free 300 email/hari) |
| Session/cache | Default repo: `database` driver — pertahankan |
| Deployment | Render Web Service (free, runtime Docker), build **non-SSR** (`npm run build`) |
| Manajer paket | **npm** (repo punya `package-lock.json`; abaikan `pnpm-workspace.yaml` bawaan starter kit) |

## 4. Keputusan Arsitektur & Rasional

1. **Anti double-booking = DB transaction + `lockForUpdate()`**, bukan unique constraint. Alasan: booking berbentuk rentang jam (start–end), overlap rentang **tidak bisa** dinyatakan sebagai constraint index. Cara benar: dalam satu transaction, kunci semua booking fasilitas+tanggal itu (`lockForUpdate()`), cek overlap terhadap status `pending`+`confirmed`, baru insert. Dua request bersamaan → hanya satu lolos.
2. **Booking berbentuk rentang jam** (`start_hour` eksklusif `end_hour`, contoh 14–16 = 2 jam) — sederhana untuk UI, cukup untuk logika overlap, pembatalan membebaskan rentang tanpa drama partial index.
3. **Status = alur terkontrol**: `pending → confirmed | cancelled`; transisi lain ditolak di server. `cancelled` tidak dihitung dalam cek overlap (slot bebas dipesan ulang).
4. **Notifikasi via queue** (`ShouldQueue`) — request user tidak menunggu SMTP. Worker jalan sebagai proses kedua di container yang sama (supervisor). Konsekuensi free tier: saat service tidur, email tertunda sampai bangun — diterima untuk portofolio.
5. **Email verifikasi akun dimatikan, email notifikasi dinyalakan** — verifikasi hanya menambah gesekan demo; notifikasi booking adalah fitur inti yang mendemonstrasikan skill queue+mail.
6. **Dev SQLite, produksi Neon** — alasan sama seperti dua projek sebelumnya; tidak ada query khusus satu DB.
7. **Test wajib** — logika bisnisnya memang layak dites serius: cek bentrok + transisi status + otorisasi (bagian 13).

## 5. Peran Pengguna

| Peran | Kemampuan |
|---|---|
| Guest | Tidak bisa apa pun — semua halaman di balik `auth` |
| User | Lihat fasilitas & jadwal, buat booking, lihat riwayat sendiri, batalkan booking miliknya |
| Admin | Semua user + CRUD fasilitas, konfirmasi/batalkan booking mana pun, dashboard semua booking |

Role global di `users.role`: `'user'` (default) / `'admin'`, via migrasi baru + middleware `role:admin`. Non-admin membuka area admin → **403**.

## 6. Skema Database

### users
Default starter kit **plus**:

| Kolom | Tipe | Catatan |
|---|---|---|
| role | varchar(20), NOT NULL, default `'user'` | nilai: `user`, `admin` |

### facilities

| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK auto increment | |
| name | varchar(100) NOT NULL | mis. "Lapangan Futsal A" |
| type | varchar(50) NOT NULL | mis. "Lapangan Futsal", "Ruang Rapat" — teks bebas, tampil sebagai badge |
| description | text NULL | |
| open_hour | tinyint NOT NULL | jam buka, mis. 8 |
| close_hour | tinyint NOT NULL | jam tutup, mis. 22 — booking valid s.d. close_hour |
| is_active | boolean, default true | nonaktif = tidak bisa dipesan, masih tampil di admin |
| created_at, updated_at | timestamp | |

### bookings

| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK auto increment | |
| facility_id | bigint FK → facilities, **ON DELETE CASCADE** | |
| user_id | bigint FK → users, **ON DELETE CASCADE** | |
| date | date NOT NULL | tanggal booking |
| start_hour | tinyint NOT NULL | mulai (inclusive) |
| end_hour | tinyint NOT NULL | selesai (**exclusive**), 14–16 berarti 14:00–16:00 |
| status | varchar(20) NOT NULL, default `'pending'` | `pending`, `confirmed`, `cancelled` |
| notes | varchar(300) NULL | catatan user |
| created_at, updated_at | timestamp | |
| — | **INDEX (facility_id, date)** | target lock & cek overlap |

Constraint unik lintas rentang **tidak dimungkinkan** — integritas dijaga transaction + lockForUpdate (bagian 4.1).

### Relasi Eloquent

- `Facility hasMany Booking` · `Booking belongsTo Facility` · `Booking belongsTo User` · `User hasMany Booking`
- Semua model `$fillable`; buat factory (`Facility`, `Booking`) untuk test.

## 7. Route

| Method | URI | Aksi | Middleware |
|---|---|---|---|
| GET | `/` | Redirect ke `/facilities` | `auth` |
| GET | `/facilities` | Daftar fasilitas (kartu: nama, tipe, jam buka) | `auth` |
| GET | `/facilities/{facility}` | Detail + **jadwal harian** (`?date=Y-m-d`) + form booking | `auth` |
| POST | `/bookings` | Buat booking | `auth` |
| GET | `/bookings` | Riwayat booking saya | `auth` |
| PUT | `/bookings/{booking}/cancel` | Batalkan booking milik sendiri | `auth` + milik sendiri |
| GET | `/admin` | Dashboard: booking pending + semua booking | `auth` + `role:admin` |
| GET/POST | `/admin/facilities/create` · `/admin/facilities` | Form & simpan fasilitas baru | `auth` + `role:admin` |
| GET/PUT | `/admin/facilities/{facility}/edit` · `/admin/facilities/{facility}` | Form & update fasilitas | `auth` + `role:admin` |
| DELETE | `/admin/facilities/{facility}` | Hapus fasilitas (dengan syarat, lihat 9.7) | `auth` + `role:admin` |
| PUT | `/admin/bookings/{booking}/confirm` | Konfirmasi booking | `auth` + `role:admin` |
| PUT | `/admin/bookings/{booking}/cancel` | Batalkan booking | `auth` + `role:admin` |
| — | `/login`, `/register`, `/logout`, `/settings/*` | Bawaan starter kit | sesuai bawaan |

Page/route `welcome` + `dashboard` bawaan dihapus.

## 8. Halaman & UI (React + shadcn/ui)

**Daftar fasilitas (`/facilities`)**
- Grid kartu: nama, badge tipe, jam buka, status aktif; klik → detail

**Detail fasilitas + jadwal (`/facilities/{facility}?date=`)**
- Header: nama, tipe, deskripsi, jam buka
- **Jadwal harian**: satu baris per jam (open_hour s.d. close_hour-1); sel terisi mewarnai sesuai status (`confirmed` = penuh, `pending` = menunggu konfirmasi), booking milik user sendiri ditandai
- Navigasi tanggal: prev/next hari + **native `<input type="date">`**
- Form booking: pilih jam mulai & jam selesai (Select), catatan opsional; error overlap tampil ramah
- Fasilitas nonaktif → form booking disembunyikan + keterangan

**Riwayat saya (`/bookings`)**
- Daftar booking milik user, urut terbaru: fasilitas, tanggal, jam, status (Badge warna), tombol "Batalkan" untuk status pending/confirmed (AlertDialog konfirmasi)

**Dashboard admin (`/admin`)**
- Panel "Menunggu Konfirmasi": booking pending dengan tombol Konfirmasi / Batalkan
- Panel semua booking (filter status sederhana), aksi sesuai status

**CRUD fasilitas (admin)**
- Form: nama, tipe, deskripsi, jam buka, jam tutup, aktif/nonaktif

**Umum**
- Halaman auth bawaan diterjemahkan ke Bahasa Indonesia
- Responsive: uji 360px, 768px, 1280px
- Waktu ditampilkan format WIB

## 9. Aturan Bisnis

1. **Booking valid** bila: fasilitas aktif · `date >= hari ini` · bila hari ini: `start_hour > jam sekarang` (WIB, `Asia/Jakarta`) · `start_hour >= open_hour` dan `end_hour <= close_hour` · `start_hour < end_hour` · durasi maksimal **4 jam**.
2. **Cek bentrok** terhadap booking status `pending`+`confirmed` di fasilitas+tanggal sama, kondisi overlap rentang: `start_baru < end_lama AND end_baru > start_lama`. Rentang bersentuhan di ujung (14–16 vs 16–18) **bukan** bentrok.
3. **Kedua cek berjalan dalam satu DB transaction dengan `lockForUpdate()`** pada booking fasilitas+tanggal tersebut, lalu insert. Gagal overlap → rollback + pesan ramah "Slot sudah dipesan orang lain".
4. **Alur status**: `pending → confirmed` (admin) · `pending → cancelled` (admin/user) · `confirmed → cancelled` (admin/user). Transisi lain ditolak di server. Cancel membebaskan slot.
5. User hanya melihat dan membatalkan booking miliknya; akses ke booking orang lain → **403**.
6. **Email notifikasi (queued, Bahasa Indonesia)** ke user:
   - `BookingCreated` — booking dibuat (status pending)
   - `BookingConfirmed` — admin mengonfirmasi
   - `BookingCancelled` — dibatalkan (isi email menyebut siapa yang membatalkan)
7. **Hapus fasilitas ditolak** bila masih ada booking `pending`/`confirmed` dengan `date >= hari ini` — admin harus batalkan dulu atau nonaktifkan fasilitasnya. Fasilitas nonaktif tetap tampil di admin, tidak bisa dipesan user.

## 10. Validasi (FormRequest, server-side)

**Fasilitas (admin):** `name` required, max 100 · `type` required, max 50 · `description` nullable, max 500 · `open_hour` required, integer 0–23 · `close_hour` required, integer 1–24, **harus > open_hour**.
**Booking (user):** `facility_id` required, exists, fasilitas aktif · `date` required, format `Y-m-d`, `>= today` · `start_hour`/`end_hour` required, integer, aturan rentang bagian 9.1 · `notes` nullable, max 300.

Error mengalir ke form React via Inertia error bag. Aturan yang butuh data (jam buka fasilitas, overlap) divalidasi di controller/action, bukan rule statis.

## 11. Keamanan

- Setiap endpoint **meng-authorize di server** (Policy/FormRequest `authorize()`), bukan hanya menyembunyikan tombol di UI
- Mass assignment: `$fillable` di semua model
- Produksi memaksa HTTPS: `AppServiceProvider::boot()` — `if (env('APP_ENV') === 'production') $url->forceScheme('https');`
- `APP_DEBUG=false` di produksi
- Kredensial Brevo hanya di env Render — tidak pernah di repo
- Lulus `composer test` (Pint + Larastan + Pest) dan `npm run types:check` (`tsc --noEmit`)

## 12. Seed Data & Akun Demo

**Akun demo (tercantum di README, `email_verified_at` terisi):**
- `admin@lapangkita.test` / `password` — admin
- `user@lapangkita.test` / `password` — user biasa

**Data seed (tanggal relatif terhadap hari ini via Carbon, supaya demo selalu hidup):**
- 4 fasilitas aktif: Lapangan Futsal A, Lapangan Futsal B (buka 8–22), Lapangan Basket (buka 8–20), Ruang Rapat Utama (buka 9–17)
- Booking milik `user@`: 1 `confirmed` besok 15–17, 1 `pending` besok 19–21, 1 `confirmed` kemarin 10–12 (riwayat), 1 `cancelled` kemarin 14–16 — semua status terwakili
- **Seeder idempoten** (`db:seed --force` aman berulang): cek `Facility::count() > 0` → skip

## 13. Test Wajib (Pest)

Feature test via HTTP endpoint, pakai factory:

1. **Overlap ditolak**: booking pada rentang yang sudah dipakai → error validasi, tidak tersimpan. Sertakan **kasus tepi**: persis sama, menabrak di awal, menabrak di akhir, rentang menempel di ujung (14–16 vs 16–18) → **valid**, rentang memuat penuh booking lama
2. **Aturan jam**: di luar jam buka, durasi >4 jam, tanggal kemarin, jam lampau hari ini → semua ditolak
3. **Slot bebas setelah cancel**: booking di-cancel → booking baru pada rentang sama berhasil
4. **Otorisasi**: user membatalkan booking orang lain → 403; user biasa buka `/admin` → 403; admin konfirmasi → status berubah
5. **Transisi status**: konfirmasi booking yang sudah `cancelled` → ditolak
6. **Queue mail**: booking dibuat → `BookingCreated` ter-push ke queue (`Queue::fake` + assert); admin konfirmasi → `BookingConfirmed` ter-push
7. **Hapus fasilitas** dengan booking masa depan → ditolak; tanpa booking masa depan → berhasil

## 14. Deployment ke Render + Neon + Brevo

1. Push repo ke GitHub.
2. **Neon**: buat project → salin connection string (tambah `?sslmode=require` bila belum ada). *Jika tools MCP Neon/Render tersedia di lingkungan agen, boleh dipakai; kalau tidak, via dashboard.*
3. **Brevo**: daftar → validasi alamat sender → buat **SMTP key**. *Jika MCP Brevo tersedia, gunakan untuk menyiapkan/memeriksa sender; SMTP key tetap dibuat di dashboard bila MCP tidak menyediakannya.*
4. **Render** → New → Web Service → repo → runtime **Docker** → region Singapore → free plan.
5. Environment variables:

| Key | Value |
|---|---|
| `APP_KEY` | output `php artisan key:generate --show` lokal |
| `APP_ENV` / `APP_DEBUG` | `production` / `false` |
| `APP_URL` | `https://<nama-service>.onrender.com` |
| `APP_LOCALE` / `APP_TIMEZONE` | `id` / `Asia/Jakarta` |
| `DB_CONNECTION` / `DATABASE_URL` | `pgsql` / connection string Neon |
| `QUEUE_CONNECTION` | `database` |
| `MAIL_MAILER` / `MAIL_HOST` / `MAIL_PORT` | `smtp` / `smtp-relay.brevo.com` / `587` |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | SMTP login Brevo / SMTP key Brevo |
| `MAIL_FROM_ADDRESS` / `MAIL_FROM_NAME` | alamat ter-validasi di Brevo / `LapangKita` |

6. **Docker (mengikat):** satu container NGINX + PHP-FPM dengan `pdo_pgsql` (pola `github.com/render-examples/php-laravel-docker`); document root `public/`; listen di env `PORT`; build asset di stage Node (`npm ci && npm run build`, **non-SSR**); **supervisor menjalankan dua proses**: web server dan `php artisan queue:work --sleep=3 --tries=3`; startup script: `composer install --no-dev --optimize-autoloader` → `config:cache` → `route:cache` → `view:cache` → `migrate --force` → `db:seed --force` → lalu supervisor start; `.dockerignore`: `vendor/`, `node_modules/`, `.env`, `database/database.sqlite`, `.git/`.

**Catatan operasional:** Neon autosuspend → cold start beberapa ratus ms (normal). Render free spin-down → queue worker ikut tidur; email tertunda sampai service bangun — diterima untuk portofolio, catat di README.

**Verifikasi pasca-deploy:** register user baru → booking besok → email `BookingCreated` masuk ke inbox → slot terisi di jadwal → login admin → konfirmasi → email `BookingConfirmed` masuk → coba booking rentang yang sama dengan user lain → ditolak ramah.

## 15. README Requirements

1. Nama + satu paragraf deskripsi + link live Render
2. Screenshot: daftar fasilitas, jadwal harian dengan form booking, dashboard admin
3. Daftar fitur
4. Stack: Laravel 13, Inertia 3 + React 19 (TypeScript), Wayfinder, shadcn/ui, Tailwind 4, SQLite (dev) / Neon PostgreSQL (prod), Brevo (mail), queue database
5. Akun demo (bagian 12)
6. Cara install lokal: clone → `composer install` → `cp .env.example .env` → `php artisan key:generate` → `php artisan migrate --seed` → `npm install` → `npm run build` → `composer run dev` (queue: `php artisan queue:work` di terminal kedua, atau sementara `QUEUE_CONNECTION=sync`)
7. Catatan deploy singkat (Render + Neon + Brevo) + batasan free tier

## 16. Kriteria Penerimaan (QA Checklist)

- [ ] `composer test` hijau (Pint + Larastan + Pest) + `npm run types:check` bersih
- [ ] Register → langsung login → lihat fasilitas → booking besok 2 jam → muncul di riwayat status pending, slot terwarnai di jadwal
- [ ] Booking rentang bertabrakan → error ramah, tidak tersimpan (uji: sama persis, menabrak sebagian, menempel ujung → **berhasil**)
- [ ] Dua tab menekan "Pesan" hampir bersamaan di slot sama → hanya satu berhasil
- [ ] User membatalkan booking → slot bebas dipesan ulang → email `BookingCancelled` masuk
- [ ] Admin: konfirmasi → status berubah + email masuk; user biasa akses `/admin` → 403
- [ ] Booking kemarin / jam lampau / di luar jam buka / >4 jam → ditolak
- [ ] Fasilitas dengan booking masa depan tidak bisa dihapus; nonaktif → tidak bisa dipesan
- [ ] Responsive 360px, 768px, 1280px
- [ ] **Di Render + Neon + Brevo:** semua alur di atas via HTTPS dengan akun demo, email nyata masuk ke inbox
- [ ] README lengkap sesuai bagian 15
- [ ] Seeder idempoten (deploy dua kali tidak menduplikasi)

## 17. Di Luar Scope (jangan dibangun)

SSR · pembayaran/deposit · booking berulang (recurring) · integrasi Google Calendar / feed iCal · kalender bulanan (cukup tampilan harian) · reminder H-1 (butuh scheduler) · notifikasi WhatsApp · soft delete · REST API publik · multi-bahasa · dark mode · update jadwal real-time antar-browser.
