import { expect, test } from '@playwright/test';
import { USER } from './helpers';

test.describe('Fitur A — Autentikasi', () => {
    test('TC-01: login dengan kredensial valid mengarahkan ke daftar fasilitas', async ({
        page,
    }) => {
        await page.goto('/login');
        await page.fill('#email', USER.email);
        await page.fill('#password', USER.password);
        await page.getByTestId('login-button').click();

        await expect(page).toHaveURL(/\/facilities$/);
        await expect(page.getByText('Pilih tempat.')).toBeVisible();
    });

    test('TC-02: login dengan password salah menampilkan pesan error dan tetap di halaman login', async ({
        page,
    }) => {
        await page.goto('/login');
        await page.fill('#email', USER.email);
        await page.fill('#password', 'password-salah');
        await page.getByTestId('login-button').click();

        await expect(
            page.getByText(
                'Email atau kata sandi yang dimasukkan tidak cocok.',
            ),
        ).toBeVisible();
        await expect(page).toHaveURL(/\/login$/);
    });

    test('TC-03: tamu yang membuka /bookings dialihkan ke halaman login', async ({
        page,
    }) => {
        await page.goto('/bookings');

        await expect(page).toHaveURL(/\/login$/);
    });
});
