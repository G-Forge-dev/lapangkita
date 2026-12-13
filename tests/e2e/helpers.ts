import { expect, type BrowserContext, type Page } from '@playwright/test';

// ID fasilitas sesuai urutan seeder (migrate:fresh --seed):
export const FUTSAL_A = 1; // Lapangan Futsal A, buka 08–22
export const FUTSAL_B = 2; // Lapangan Futsal B, buka 08–22
export const BASKET = 3; // Lapangan Basket, buka 08–20

export const USER = { email: 'user@lapangkita.test', password: 'password' };
export const ADMIN = { email: 'admin@lapangkita.test', password: 'password' };

/**
 * Tanggal (Y-m-d) relatif terhadap hari ini menurut WIB.
 * Logika "slot lampau" aplikasi memakai timezone Asia/Jakarta,
 * jadi test tidak boleh bergantung pada timezone mesin eksekusi.
 */
export function wibDate(offsetDays: number): string {
    const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
    wib.setUTCDate(wib.getUTCDate() + offsetDays);
    return wib.toISOString().slice(0, 10);
}

export const tomorrow = () => wibDate(1);
export const yesterday = () => wibDate(-1);

export function hourLabel(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
}

export async function login(
    page: Page,
    account: { email: string; password: string },
): Promise<void> {
    await page.goto('/login');
    await page.fill('#email', account.email);
    await page.fill('#password', account.password);
    await page.getByTestId('login-button').click();
    // Fortify mengarahkan login sukses ke /facilities (config fortify.home).
    await expect(page).toHaveURL(/\/facilities$/);
}

/** Pilih jam pada Select (radix) di form booking. */
export async function selectHour(
    page: Page,
    id: 'start_hour' | 'end_hour',
    hour: number,
): Promise<void> {
    await page.locator(`#${id}`).click();
    await page
        .getByRole('option', { name: hourLabel(hour), exact: true })
        .click();
}

/** Buka halaman jadwal fasilitas, isi form booking, lalu kirim. */
export async function submitBooking(
    page: Page,
    opts: {
        facilityId: number;
        date: string;
        start: number;
        end: number;
        notes: string;
    },
): Promise<void> {
    await page.goto(`/facilities/${opts.facilityId}?date=${opts.date}`);
    await selectHour(page, 'start_hour', opts.start);
    await selectHour(page, 'end_hour', opts.end);
    await page.fill('#notes', opts.notes);
    await page.getByRole('button', { name: 'Pesan sekarang' }).click();
}

/** Baris booking di halaman /bookings, dikenali lewat catatan unik. */
export function myBookingRow(page: Page, notes: string) {
    return page
        .getByText(notes, { exact: true })
        .locator('xpath=ancestor::article');
}

/** Baris jadwal untuk satu jam pada halaman detail fasilitas. */
export function scheduleRow(page: Page, hour: number) {
    // Label jam jadwal memakai class tabular-nums — supaya tidak bentrok
    // dengan teks jam pada Select form booking yang bisa bernilai sama persis.
    return page
        .locator(`div.tabular-nums:text-is("${hourLabel(hour)}")`)
        .locator('..');
}

/**
 * POST /bookings langsung tanpa lewat UI — untuk menguji validasi server
 * pada input yang sudah diblokir oleh UI (durasi >4 jam, tanggal lampau).
 * Cookie sesi dan header X-XSRF-TOKEN diambil dari konteks browser yang
 * sudah login. Mengembalikan status HTTP (302 = ditolak & dialihkan kembali).
 */
export async function postBooking(
    context: BrowserContext,
    data: Record<string, string>,
): Promise<number> {
    const xsrf = (await context.cookies()).find(
        (cookie) => cookie.name === 'XSRF-TOKEN',
    );
    const response = await context.request.post('/bookings', {
        form: data,
        headers: xsrf ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrf.value) } : {},
        maxRedirects: 0,
    });
    return response.status();
}

/** Catatan unik per eksekusi supaya baris booking mudah dituju dan di-assert. */
export function uniqueNotes(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e4)}`;
}
