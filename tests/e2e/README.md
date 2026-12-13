# Automation Testing E2E — LapangKita (Playwright)

Pengujian otomatis end-to-end dengan **Playwright** untuk tugas Quality Assurance. 12 test case otomatis di folder ini; 3 test case manual (TC-06, TC-11, TC-15) didokumentasikan di [`docs/test-cases.md`](../../docs/test-cases.md).

## Lingkungan uji

| Komponen | Nilai |
| --- | --- |
| Aplikasi | LapangKita (Laravel 13 + Inertia 3 + React 19), dijalankan lokal |
| Basis URL | `http://127.0.0.1:8000` (ubah lewat env `E2E_BASE_URL`) |
| Browser | Chromium headless (dibundel Playwright) |
| Database | SQLite lokal, **di-reset ke seed sebelum tiap eksekusi** |
| Data uji | Akun demo seeder + tanggal relatif WIB (`helpers.ts`) |
| Versi tool | `npx playwright --version` (pengembangan memakai 1.66.0) |

Data uji peran: `admin@lapangkita.test` / `password` (admin) dan `user@lapangkita.test` / `password` (user). Seeder juga menyiapkan booking deterministik di Lapangan Futsal A besok: 15–17 (confirmed) dan 19–21 (pending). Setiap test membuat booking dengan catatan unik (`uniqueNotes`) supaya barisnya mudah dituju dan tidak saling ganggu antar test.

## Prasyarat

1. PHP 8.3+, Composer, Node 22+, SQLite.
2. Aplikasi siap dijalankan lokal:
   ```bash
   composer install
   cp .env.example .env      # skip bila .env sudah ada
   php artisan key:generate  # skip bila APP_KEY sudah terisi
   npm install
   npm run build             # aset statis untuk php artisan serve
   ```
3. Browser test sekali saja:
   ```bash
   npx playwright install chromium
   ```

## Menjalankan

```bash
npm run test:e2e
```

Perintah ini (a) mereset database (`php artisan migrate:fresh --seed`) lalu (b) menjalankan seluruh test. Sebelum test utama, project `setup` login sekali sebagai user dan admin dan menyimpan sesinya ke `tests/e2e/.auth/` (dipakai ulang semua test lewat `storageState`) — ini menghindari throttle login Fortify (~5 percobaan/menit per email+IP). Server web otomatis dinyalakan oleh Playwright (`php artisan serve --host=127.0.0.1 --port=8000`); bila kamu sudah punya dev server jalan di port itu, ia dipakai ulang, tidak diduplikasi.

Varian lain:

```bash
npx playwright test                     # tanpa reset database (state eksekusi sebelumnya tersisa)
npx playwright test booking.spec.ts      # satu file saja
npx playwright test --headed             # lihat browser, enak untuk demo/screenshot
npx playwright show-report               # laporan HTML lengkap + screenshot tiap test
```

Penting: jalankan **suite penuh di atas database hasil seed ulang**. Test memakai slot jam yang saling eksklusif agar tidak bergantung satu sama lain, tetapi test dijalankan berurutan (`workers: 1`) karena berbagi satu database.

## Assertion penting

| Test | Assertion kunci | Yang dibuktikan |
| --- | --- | --- |
| TC-01 | URL berubah ke `/facilities` + teks "Pilih tempat." tampil | Login sukses mengarahkan ke halaman utama aplikasi |
| TC-02 | Teks "Email atau kata sandi yang dimasukkan tidak cocok." tampil, URL tetap `/login` | Kredensial salah ditolak dengan pesan ramah |
| TC-03 | URL berubah ke `/login` | Halaman berauth tidak bisa diakses tamu |
| TC-04 | 4 kartu fasilitas + heading muncul/hilang saat filter diklik | Daftar & filter fasilitas benar |
| TC-05 | Baris jam 15/16 berlabel "Dikonfirmasi", jam 19 "Menunggu", jam 17 "Kosong" | Jadwal harian menandai slot sesuai status seed |
| TC-07 | Toast sukses + baris riwayat berlabel "Menunggu" + slot 10 berpenanda "Booking saya" | Booking valid tersimpan sebagai pending dan terlihat user |
| TC-08 | Teks "Slot sudah dipesan orang lain. Silakan pilih jam lain." tampil + catatan `-bentrok` tidak ada di riwayat | Anti double-booking menolak overlap, booking tidak tersimpan |
| TC-09 | Opsi jam selesai "13:00" tidak tersedia di UI; request langsung 8–13 → HTTP 302 + tidak ada di riwayat | Dua lapis: UI membatasi pilihan, server tetap menolak durasi >4 jam |
| TC-10 | Halaman jadwal kemarin menampilkan "Tanggal sudah lewat"; request langsung tanggal kemarin → 302 + tidak tersimpan | Dua lapis untuk tanggal lampau |
| TC-12 | Badge berubah "Dibatalkan", lalu booking 08–10 yang sama berhasil dipesan ulang | Pembatalan membebaskan slot |
| TC-13 | Baris pending admin hilang + toast "Booking berhasil dikonfirmasi." + riwayat user berlabel "Dikonfirmasi" | Alur konfirmasi admin utuh dari dua sisi |
| TC-14 | Respons HTTP 403, heading "Dashboard Admin" tidak dirender | Otorisasi role ditolak server, bukan sekadar disembunyikan UI |

Bagian script yang menarik untuk laporan:

- `helpers.ts → postBooking()` — mengirim `POST /bookings` langsung dari konteks browser yang sudah login (cookie sesi + header `X-XSRF-TOKEN` untuk CSRF), tanpa lewat UI. Dipakai TC-09/TC-10 karena **UI sudah memblokir input tersebut** (opsi jam dibatasi, tanggal lampau mengganti form), sehingga validasi server hanya bisa diuji dengan request langsung. Ini bukti _defense in depth_: dua lapis penjaga.
- `helpers.ts → wibDate()` — menghitung tanggal relatif terhadap **WIB**, bukan timezone mesin eksekusi, karena aturan "slot lampau" aplikasi memakai `Asia/Jakarta`.
- `booking.spec.ts → TC-08` — menyiapkan sendiri data bentroknnya (pesan 12–14 dulu, lalu coba 13–15) supaya tidak bergantung pada data seed.

## Bukti eksekusi

- `playwright-report/index.html` (buka via `npx playwright show-report`) — status pass/fail semua test + screenshot tiap test.
- `test-results/` — trace lengkap tiap test yang gagal (bisa dibuka di `trace.playwright.dev`).
- Untuk laporan: jalankan `npx playwright test --headed`, screenshot manual tiap alur, atau pakai screenshot dari HTML report.

## Keterbatasan yang diketahui

1. **Throttle login Fortify**: maksimal ~5 percobaan login per menit per email+IP, dihitung termasuk yang sukses. Karena itu suite memakai project `setup` — login hanya 2× (user, admin) + TC-01/TC-02 yang memang menguji login. Eksekusi normal aman; tetapi mengulang suite beberapa kali **dalam satu menit** bisa memicu pesan "Terlalu banyak percobaan masuk" pada TC-01/TC-02 — tunggu sebentar lalu jalankan lagi.
2. **TC-11 (jam lampau) sengaja manual**: hasilnya bergantung jam eksekusi (mis. jam 03:00 WIB tidak ada slot lampau yang masih dalam jam buka 08–22). Diotomatisasi berisiko flaky.
3. **Suite berbagi satu database** — tidak bisa `--workers` lebih dari 1.
4. **Email notifikasi tidak diuji di sini** (TC-15 manual): dev memakai `MAIL_MAILER=log`; jalankan `php artisan queue:work` lalu periksa `storage/logs/laravel.log`.
5. Playwright menguji lewat browser seperti user asli — bug di luar alur yang diuji (mis. CSS responsive, kontras warna) tidak terdeteksi.
