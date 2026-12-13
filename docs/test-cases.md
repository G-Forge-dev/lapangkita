# Rancangan Test Case — LapangKita

Proyek Automation Testing mata kuliah Quality Assurance. Target: aplikasi LapangKita (pemesanan fasilitas olahraga & ruang) yang dijalankan **lokal** (Laravel 13 + Inertia 3 + React 19, database SQLite hasil seeder). Pengujian tidak menyentuh deployment live di Render agar data demo tidak tercemar.

- **Tool otomatis:** Playwright (`@playwright/test`) — TypeScript (sama dengan stack aplikasi), auto-wait tahan flaky, screenshot/trace per test sebagai bukti, gratis.
- **Versi aplikasi:** cantumkan commit hash saat eksekusi (`git rev-parse --short HEAD`).
- **Versi tool:** `npx playwright --version` (pengembangan: 1.66.0) + Chromium bundel.
- **Browser:** Chromium headless; viewport desktop default.
- **Data uji:** akun demo seeder (`admin@lapangkita.test` / `user@lapangkita.test`, password `password`), 4 fasilitas aktif, booking seed deterministik di Futsal A besok (15–17 confirmed, 19–21 pending). Test membuat data sendiri dengan catatan unik per eksekusi.

**Definisi status** (dipakai konsisten): **pass** = hasil aktual sesuai harapan; **fail** = hasil berbeda dari harapan; **blocked** = pengujian terhalang (mis. lingkungan); **not run** = belum dijalankan. Kolom "hasil aktual & status" di bawah diisi saat eksekusi.

## Ringkasan

| Metode                | Jumlah                            |
| --------------------- | --------------------------------- |
| Otomatis (Playwright) | 12 (TC-01–05, TC-07–10, TC-12–14) |
| Manual                | 3 (TC-06, TC-11, TC-15)           |
| Total                 | 15 — positif 7, negatif 8         |

---

## Fitur A — Autentikasi

### TC-01 Login dengan kredensial valid — POSITIF — Otomatis (`auth.spec.ts`)

- **Tujuan:** user terdaftar bisa masuk dan diarahkan ke halaman aplikasi.
- **Prasyarat:** akun `user@lapangkita.test` ada (seeder); tidak sedang login.
- **Data uji:** email `user@lapangkita.test`, password `password`.
- **Langkah:** buka `/login` → isi email & password → klik "Masuk".
- **Hasil diharapkan:** diarahkan ke `/facilities`; halaman daftar fasilitas tampil (teks "Pilih tempat.").
- **Hasil aktual / status:** diisi saat eksekusi.

### TC-02 Login dengan password salah — NEGATIF — Otomatis (`auth.spec.ts`)

- **Tujuan:** kredensial salah ditolak dengan pesan ramah, tidak masuk.
- **Prasyarat:** sama dengan TC-01.
- **Data uji:** email valid + password `password-salah`.
- **Langkah:** buka `/login` → isi → klik "Masuk".
- **Hasil diharapkan:** pesan "Email atau kata sandi yang dimasukkan tidak cocok." tampil; tetap di `/login`.
- **Catatan:** throttle Fortify ~5 percobaan gagal/menit — jangan ulang berlebihan saat demo.

### TC-03 Tamu membuka halaman berauth — NEGATIF — Otomatis (`auth.spec.ts`)

- **Tujuan:** halaman `/bookings` tidak bisa diakses tanpa login.
- **Prasyarat:** tidak ada sesi login (context browser baru).
- **Langkah:** buka `/bookings` langsung.
- **Hasil diharapkan:** dialihkan ke `/login`.

## Fitur B — Fasilitas & jadwal

### TC-04 Daftar fasilitas & filter tipe — POSITIF — Otomatis (`facilities.spec.ts`)

- **Tujuan:** semua fasilitas aktif tampil dan filter tipe menyaring daftar.
- **Prasyarat:** database hasil seeder (4 fasilitas aktif).
- **Data uji:** tanpa login; tipe "Lapangan Basket" untuk filter.
- **Langkah:** buka `/facilities` → pastikan 4 kartu tampil → klik filter "Lapangan Basket" → klik "Semua".
- **Hasil diharapkan:** teks "4 fasilitas aktif"; kartu Futsal A/B, Basket, Ruang Rapat Utama tampil; saat difilter hanya kartu Basket yang tampil; kembali lengkap saat "Semua".

### TC-05 Jadwal harian menandai slot terisi — POSITIF — Otomatis (`facilities.spec.ts`)

- **Tujuan:** jadwal harian benar menandai slot sesuai status booking, dan bisa dilihat tamu.
- **Prasyarat:** database hasil seeder (Futsal A besok: 15–17 confirmed, 19–21 pending).
- **Langkah:** buka `/facilities/1?date=<besok>` tanpa login.
- **Hasil diharapkan:** baris 15:00 & 16:00 berlabel "Dikonfirmasi", 19:00 "Menunggu", 10:00 "Kosong"; penanda "Booking saya" tidak muncul untuk tamu.

### TC-06 Fasilitas nonaktif menyembunyikan form booking + cek responsive — NEGATIF — MANUAL

- **Tujuan:** fasilitas nonaktif tidak bisa dipesan; tampilan tetap terbaca di layar kecil.
- **Prasyarat:** login admin; ada fasilitas aktif untuk dinonaktifkan sementara.
- **Langkah:** (1) admin buka `/admin` → Ubah salah satu fasilitas → matikan "Aktif" → simpan. (2) kunjungi halaman detail fasilitas itu. (3) set viewport 360px dan periksa halaman daftar + jadwal.
- **Hasil diharapkan:** panel kanan menampilkan "Fasilitas sedang nonaktif" (form booking hilang); fasilitas tidak muncul lagi di daftar publik; layout 360px tidak ada elemen terpotong/tumpang tindih. Setelah selesai: kembalikan fasilitas ke aktif.
- **Alasan manual:** butuh setup data lewat admin yang mengubah state bersama + verifikasi visual (layout) yang tidak layak di-assert otomatis dalam scope tugas.

## Fitur C — Booking

### TC-07 Booking slot valid — POSITIF — Otomatis (`booking.spec.ts`)

- **Tujuan:** user bisa memesan slot kosong dalam jam operasional.
- **Prasyarat:** login sebagai user; Futsal A besok slot 10–12 kosong.
- **Data uji:** Futsal A, tanggal besok, 10:00–12:00, catatan unik `e2e-tc07-*`.
- **Langkah:** buka jadwal Futsal A besok → pilih Mulai 10:00, Selesai 12:00 → isi catatan → klik "Pesan sekarang" → buka `/bookings`.
- **Hasil diharapkan:** toast "Booking berhasil dibuat dan menunggu konfirmasi admin."; baris jadwal 10:00 berlabel "Menunggu" + penanda "Booking saya"; riwayat menampilkan booking berstatus Menunggu.

### TC-08 Booking menabrak slot terisi — NEGATIF — Otomatis (`booking.spec.ts`)

- **Tujuan:** dua booking tidak bisa menempati rentang jam yang sama.
- **Prasyarat:** login sebagai user.
- **Data uji:** Futsal A besok 12:00–14:00 (dibuat test), lalu percobaan 13:00–15:00.
- **Langkah:** pesan 12:00–14:00 → pesan lagi 13:00–15:00 → buka `/bookings`.
- **Hasil diharapkan:** pesan "Slot sudah dipesan orang lain. Silakan pilih jam lain." tampil; booking kedua tidak tersimpan (catatan `-bentrok` tidak ada di riwayat).

### TC-09 Durasi lebih dari 4 jam — NEGATIF — Otomatis (`booking.spec.ts`)

- **Tujuan:** booking lebih dari 4 jam tidak bisa dibuat (UI dan server).
- **Prasyarat:** login sebagai user.
- **Data uji:** Futsal A besok mulai default 08:00 (UI); request langsung ke `/bookings` dengan Lapangan Basket 08:00–13:00 (5 jam).
- **Langkah:** (1) buka jadwal, periksa opsi jam selesai pada form. (2) kirim POST langsung dengan data 5 jam (helper `postBooking`). (3) buka `/bookings`.
- **Hasil diharapkan:** (1) opsi jam selesai maksimal 12:00 — "13:00" tidak tersedia; (2) server menolak (redirect 302, tidak tersimpan); (3) catatan uji tidak ada di riwayat.
- **Catatan untuk laporan:** dua lapis pengujian (UI membatasi pilihan + server tetap memvalidasi) — request langsung dipakai karena UI memblokir inputnya.

### TC-10 Tanggal lampau — NEGATIF — Otomatis (`booking.spec.ts`)

- **Tujuan:** booking tanggal kemarin ditolak di UI maupun server.
- **Prasyarat:** login sebagai user.
- **Data uji:** Futsal A tanggal kemarin 10:00–12:00.
- **Langkah:** (1) buka jadwal dengan `?date=<kemarin>`. (2) kirim POST langsung dengan tanggal kemarin. (3) buka `/bookings`.
- **Hasil diharapkan:** (1) panel menampilkan "Tanggal sudah lewat" (form hilang); (2) server menolak (302); (3) tidak tersimpan di riwayat.

### TC-11 Jam lampau pada hari ini — NEGATIF — MANUAL

- **Tujuan:** slot yang sudah lewat hari ini tidak bisa dipesan.
- **Prasyarat:** login sebagai user; eksekusi di antara jam buka (mis. 10:00–17:00 WIB).
- **Langkah:** buka jadwal Futsal A hari ini → periksa pilihan jam mulai → coba pilih jam yang sudah lewat.
- **Hasil diharapkan:** jam lampau tidak muncul di pilihan (form mulai dari jam berikutnya); slot lampau berlabel "Sudah lewat".
- **Alasan manual:** hasil bergantung jam eksekusi — malam hari semua jam terpakai valid, pagi butuh jam < sekarang yang ≥ jam buka; diotomatisasi berisiko gagal bukan karena bug aplikasi.

## Fitur D — Alur status & admin

### TC-12 Batalkan booking, slot bebas dipesan ulang — POSITIF — Otomatis (`booking.spec.ts`)

- **Tujuan:** pembatalan user bekerja dan slotnya bisa dipakai orang lain.
- **Prasyarat:** login sebagai user.
- **Data uji:** Futsal A besok 08:00–10:00 (dibuat test).
- **Langkah:** pesan 08:00–10:00 → buka `/bookings` → klik "Batalkan" → konfirmasi "Ya, batalkan" → buka jadwal Futsal A besok → pesan ulang 08:00–10:00.
- **Hasil diharapkan:** toast "Booking berhasil dibatalkan."; badge berubah "Dibatalkan"; **booking ulang pada slot yang sama berhasil** (bukti slot dibebaskan).

### TC-13 Admin mengonfirmasi booking pending — POSITIF — Otomatis (`admin.spec.ts`)

- **Tujuan:** alur konfirmasi admin utuh dari dua sisi (admin dan pemilik booking).
- **Prasyarat:** akun admin seeder; user membuat booking pending baru.
- **Data uji:** Futsal B besok 12:00–14:00 dengan catatan unik `e2e-tc13-*`.
- **Langkah:** login user → pesan slot → login admin di konteks terpisah → buka `/admin` → klik "Konfirmasi" pada baris ber-catatan tersebut → login user lihat `/bookings`.
- **Hasil diharapkan:** toast "Booking berhasil dikonfirmasi."; baris keluar dari antrean "Menunggu Konfirmasi"; di sisi user status booking berubah "Dikonfirmasi".

### TC-14 User biasa membuka area admin — NEGATIF — Otomatis (`admin.spec.ts`)

- **Tujuan:** otorisasi role dijaga server, bukan hanya disembunyikan di UI.
- **Prasyarat:** login sebagai user biasa.
- **Langkah:** buka `/admin` langsung.
- **Hasil diharapkan:** respons HTTP 403; halaman dashboard admin tidak dirender.

### TC-15 Konten email notifikasi — POSITIF — MANUAL

- **Tujuan:** tiga email notifikasi terkirim dengan Bahasa Indonesia dan isi benar.
- **Prasyarat:** `MAIL_MAILER=log`; worker jalan (`php artisan queue:work`).
- **Langkah:** buat booking → catat log; minta admin konfirmasi → catat log; batalkan → catat log. Periksa `storage/logs/laravel.log`.
- **Hasil diharapkan:** email `BookingCreated`, `BookingConfirmed`, `BookingCancelled` terkirim ke email user, berbahasa Indonesia; email pembatalan menyebut siapa yang membatalkan.
- **Alasan manual:** email berada di luar browser — diverifikasi dari log antrean, bukan UI.

---

## Catatan pemetaan bukti & Jira

- Proyek Jira: **QA Testing (KAN)** di `maghofur.atlassian.net` — setiap TC di atas = satu issue (Epic per fitur), hasil eksekusi awal dan retest dicatat pada komentar issue; bug ditautkan ke TC terkait.
- Pemetaan issue:

| Epic                          | Key Jira | Test case             | Key Jira                 |
| ----------------------------- | -------- | --------------------- | ------------------------ |
| Fitur A — Autentikasi         | KAN-5    | TC-01 · TC-02 · TC-03 | KAN-9 · KAN-10 · KAN-11  |
| Fitur B — Fasilitas & jadwal  | KAN-6    | TC-04 · TC-05 · TC-06 | KAN-12 · KAN-13 · KAN-14 |
| Fitur C — Booking             | KAN-7    | TC-07 … TC-12         | KAN-15 … KAN-20          |
| Fitur D — Admin & alur status | KAN-8    | TC-13 · TC-14 · TC-15 | KAN-21 · KAN-22 · KAN-23 |

- Bukti otomatis: screenshot + HTML report Playwright (`npx playwright show-report`), laporan `list` di terminal, commit hash aplikasi.
- Petunjuk menjalankan otomatis: lihat [`tests/e2e/README.md`](../tests/e2e/README.md).
