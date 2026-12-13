import { defineConfig, devices } from '@playwright/test';

// Basis URL aplikasi lokal. Ubah lewat E2E_BASE_URL bila port dev server berbeda.
const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8000';

export default defineConfig({
    testDir: './tests/e2e',
    // Seluruh test berbagi satu database hasil seeder, jadi harus berurutan.
    fullyParallel: false,
    workers: 1,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL,
        // Konvensi atribut test di repo ini memakai data-test, bukan data-testid.
        testIdAttribute: 'data-test',
        // Bukti eksekusi untuk laporan: screenshot semua test, trace saat gagal.
        screenshot: 'on',
        trace: 'retain-on-failure',
    },
    webServer: {
        // Server hanya untuk menjalankan test; pakai `composer run dev` untuk development.
        command: 'php artisan serve --host=127.0.0.1 --port=8000',
        url: baseURL,
        reuseExistingServer: true,
        timeout: 30_000,
    },
    projects: [
        {
            // Login sekali per peran lalu simpan sesinya (storageState).
            // Fortify membatasi ~5 percobaan login per menit per email+IP,
            // jadi login di setiap test akan memicu throttle.
            name: 'setup',
            testMatch: '**/*.setup.ts',
        },
        {
            name: 'chromium',
            dependencies: ['setup'],
            testIgnore: '**/*.setup.ts',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
