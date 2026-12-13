import { expect, test } from '@playwright/test';
import {
    FUTSAL_B,
    myBookingRow,
    submitBooking,
    tomorrow,
    uniqueNotes,
} from './helpers';

const BOOKING_CREATED_TOAST =
    'Booking berhasil dibuat dan menunggu konfirmasi admin.';

// Sesi user & admin disiapkan sekali oleh project setup (throttle login Fortify).
const USER_STATE = 'tests/e2e/.auth/user.json';
const ADMIN_STATE = 'tests/e2e/.auth/admin.json';

// Konteks buatan tidak mewarisi baseURL dari config, jadi diberikan eksplisit.
const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8000';

test.use({ storageState: USER_STATE });

test.describe('Fitur D — Admin & alur status', () => {
    test('TC-13: admin dapat mengonfirmasi booking pending menjadi confirmed', async ({
        browser,
    }) => {
        // User membuat booking pending miliknya.
        const userContext = await browser.newContext({
            baseURL,
            storageState: USER_STATE,
        });
        const userPage = await userContext.newPage();
        const notes = uniqueNotes('e2e-tc13');
        await submitBooking(userPage, {
            facilityId: FUTSAL_B,
            date: tomorrow(),
            start: 12,
            end: 14,
            notes,
        });
        await expect(userPage.getByText(BOOKING_CREATED_TOAST)).toBeVisible();

        // Admin mengonfirmasi dari dashboard.
        const adminContext = await browser.newContext({
            baseURL,
            storageState: ADMIN_STATE,
        });
        const adminPage = await adminContext.newPage();
        await adminPage.goto('/admin');

        const pendingRow = adminPage
            .getByText(`Catatan: ${notes}`, { exact: true })
            .locator('..')
            .locator('..');
        await expect(pendingRow).toBeVisible();
        await pendingRow.getByRole('button', { name: 'Konfirmasi' }).click();

        await expect(
            adminPage.getByText('Booking berhasil dikonfirmasi.'),
        ).toBeVisible();
        // Baris booking sudah keluar dari antrean pending.
        await expect(
            adminPage.getByText(`Catatan: ${notes}`, { exact: true }),
        ).toHaveCount(0);

        // Status booking milik user berubah menjadi Dikonfirmasi.
        await userPage.goto('/bookings');
        await expect(myBookingRow(userPage, notes)).toContainText(
            'Dikonfirmasi',
        );

        await userContext.close();
        await adminContext.close();
    });

    test('TC-14: user biasa yang membuka /admin ditolak dengan 403', async ({
        page,
    }) => {
        const response = await page.goto('/admin');
        expect(response?.status()).toBe(403);
        await expect(
            page.getByRole('heading', { name: 'Dashboard Admin' }),
        ).toHaveCount(0);
    });
});
