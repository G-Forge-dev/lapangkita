import { expect, test } from '@playwright/test';
import { scheduleRow, tomorrow } from './helpers';

test.describe('Fitur B — Fasilitas & jadwal', () => {
    test('TC-04: daftar fasilitas menampilkan 4 fasilitas aktif dan filter tipe bekerja', async ({
        page,
    }) => {
        await page.goto('/facilities');

        await expect(page.getByText('4 fasilitas aktif')).toBeVisible();
        for (const name of [
            'Lapangan Futsal A',
            'Lapangan Futsal B',
            'Lapangan Basket',
            'Ruang Rapat Utama',
        ]) {
            await expect(page.getByRole('heading', { name })).toBeVisible();
        }

        // Filter tipe: hanya kartu bertipe terpilih yang tampil.
        await page.getByRole('button', { name: 'Lapangan Basket' }).click();
        await expect(
            page.getByRole('heading', { name: 'Lapangan Basket' }),
        ).toBeVisible();
        await expect(
            page.getByRole('heading', { name: 'Lapangan Futsal A' }),
        ).toHaveCount(0);

        await page.getByRole('button', { name: 'Semua' }).click();
        await expect(
            page.getByRole('heading', { name: 'Ruang Rapat Utama' }),
        ).toBeVisible();
    });

    test('TC-05: jadwal harian menandai slot terisi sesuai status booking (tanpa login)', async ({
        page,
    }) => {
        // Seed: Futsal A besok sudah terisi 15–17 (confirmed) dan 19–21 (pending).
        await page.goto(`/facilities/1?date=${tomorrow()}`);

        await expect(scheduleRow(page, 15)).toContainText('Dikonfirmasi');
        await expect(scheduleRow(page, 16)).toContainText('Dikonfirmasi');
        await expect(scheduleRow(page, 19)).toContainText('Menunggu');
        // Jam 17 bebas: booking seed 15–17 berakhir eksklusif di 17.
        await expect(scheduleRow(page, 17)).toContainText('Kosong');
        // Tamu tidak melihat penanda "Booking saya" pada slot orang lain.
        await expect(
            scheduleRow(page, 15).getByText('Booking saya'),
        ).toHaveCount(0);
    });
});
