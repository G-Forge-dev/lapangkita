import { expect, test } from '@playwright/test';
import {
    BASKET,
    FUTSAL_A,
    hourLabel,
    myBookingRow,
    postBooking,
    scheduleRow,
    submitBooking,
    tomorrow,
    uniqueNotes,
    yesterday,
} from './helpers';

const BOOKING_CREATED_TOAST =
    'Booking berhasil dibuat dan menunggu konfirmasi admin.';

// Sesi user disiapkan sekali oleh project setup (throttle login Fortify).
test.use({ storageState: 'tests/e2e/.auth/user.json' });

test.describe('Fitur C — Booking', () => {
    test('TC-07: booking valid tampil di riwayat sebagai pending dan mengisi jadwal', async ({
        page,
    }) => {
        const notes = uniqueNotes('e2e-tc07');

        await submitBooking(page, {
            facilityId: FUTSAL_A,
            date: tomorrow(),
            start: 10,
            end: 12,
            notes,
        });

        await expect(page.getByText(BOOKING_CREATED_TOAST)).toBeVisible();
        await expect(scheduleRow(page, 10)).toContainText('Menunggu');
        await expect(scheduleRow(page, 10)).toContainText('Booking saya');

        await page.goto('/bookings');
        await expect(myBookingRow(page, notes)).toContainText('Menunggu');
    });

    test('TC-08: booking pada slot yang bentrok ditolak dengan pesan ramah', async ({
        page,
    }) => {
        const notes = uniqueNotes('e2e-tc08');

        // Slot 12–14 dipesan lebih dulu, lalu dicoba menabrak dengan 13–15.
        await submitBooking(page, {
            facilityId: FUTSAL_A,
            date: tomorrow(),
            start: 12,
            end: 14,
            notes,
        });
        await expect(page.getByText(BOOKING_CREATED_TOAST)).toBeVisible();

        await submitBooking(page, {
            facilityId: FUTSAL_A,
            date: tomorrow(),
            start: 13,
            end: 15,
            notes: `${notes}-bentrok`,
        });

        await expect(
            page.getByText(
                'Slot sudah dipesan orang lain. Silakan pilih jam lain.',
            ),
        ).toBeVisible();

        // Booking kedua tidak tersimpan.
        await page.goto('/bookings');
        await expect(myBookingRow(page, `${notes}-bentrok`)).toHaveCount(0);
    });

    test('TC-09: durasi lebih dari 4 jam tidak bisa dipilih di UI dan ditolak server', async ({
        page,
    }) => {
        // UI membatasi pilihan jam selesai maksimal start+4 (default start 08).
        await page.goto(`/facilities/${FUTSAL_A}?date=${tomorrow()}`);
        await page.locator('#end_hour').click();
        await expect(
            page.getByRole('option', { name: hourLabel(12), exact: true }),
        ).toHaveCount(1);
        await expect(
            page.getByRole('option', { name: hourLabel(13), exact: true }),
        ).toHaveCount(0);
        await page.keyboard.press('Escape');

        // Validasi server tetap dijaga — UI bisa dilewati dengan request langsung.
        const notes = uniqueNotes('e2e-tc09');
        const status = await postBooking(page.context(), {
            facility_id: String(BASKET),
            date: tomorrow(),
            start_hour: '8',
            end_hour: '13',
            notes,
        });
        expect(status).toBe(302); // ditolak dan dialihkan kembali

        // Booking tidak tersimpan.
        await page.goto('/bookings');
        await expect(myBookingRow(page, notes)).toHaveCount(0);
    });

    test('TC-10: tanggal lampau tidak bisa dipesan, baik lewat UI maupun server', async ({
        page,
    }) => {
        // UI: halaman jadwal tanggal kemarin mengganti form dengan pemberitahuan.
        await page.goto(`/facilities/${FUTSAL_A}?date=${yesterday()}`);
        await expect(page.getByText('Tanggal sudah lewat')).toBeVisible();

        // Server tetap menolak meski UI dilewati.
        const notes = uniqueNotes('e2e-tc10');
        const status = await postBooking(page.context(), {
            facility_id: String(FUTSAL_A),
            date: yesterday(),
            start_hour: '10',
            end_hour: '12',
            notes,
        });
        expect(status).toBe(302);

        await page.goto('/bookings');
        await expect(myBookingRow(page, notes)).toHaveCount(0);
    });

    test('TC-12: membatalkan booking membebaskan slot untuk dipesan ulang', async ({
        page,
    }) => {
        const notes = uniqueNotes('e2e-tc12');

        await submitBooking(page, {
            facilityId: FUTSAL_A,
            date: tomorrow(),
            start: 8,
            end: 10,
            notes,
        });
        await expect(page.getByText(BOOKING_CREATED_TOAST)).toBeVisible();

        // Batalkan lewat dialog konfirmasi.
        await page.goto('/bookings');
        await myBookingRow(page, notes)
            .getByRole('button', { name: 'Batalkan' })
            .click();
        await page.getByRole('button', { name: 'Ya, batalkan' }).click();
        await expect(
            page.getByText('Booking berhasil dibatalkan.'),
        ).toBeVisible();
        await expect(myBookingRow(page, notes)).toContainText('Dibatalkan');

        // Slot 08–10 bebas kembali: form default (08–10) langsung bisa dipesan.
        await page.goto(`/facilities/${FUTSAL_A}?date=${tomorrow()}`);
        await page.fill('#notes', `${notes}-ulang`);
        await page.getByRole('button', { name: 'Pesan sekarang' }).click();
        await expect(page.getByText(BOOKING_CREATED_TOAST)).toBeVisible();
        await expect(scheduleRow(page, 8)).toContainText('Booking saya');
    });
});
