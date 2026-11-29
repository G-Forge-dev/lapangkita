import type { BookingStatus } from '@/types';

export function formatHour(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
}

export function formatDate(date: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    }).format(new Date(`${date.slice(0, 10)}T00:00:00+07:00`));
}

export function addDays(date: string, days: number): string {
    const value = new Date(`${date.slice(0, 10)}T00:00:00Z`);
    value.setUTCDate(value.getUTCDate() + days);

    return value.toISOString().slice(0, 10);
}

export const statusMeta: Record<
    BookingStatus,
    { label: string; className: string }
> = {
    pending: {
        label: 'Menunggu',
        className: 'border-clay/40 bg-clay/10 text-ink',
    },
    confirmed: {
        label: 'Dikonfirmasi',
        className: 'border-court/25 bg-court/10 text-court',
    },
    cancelled: {
        label: 'Dibatalkan',
        className: 'border-ink/15 bg-ink/5 text-smoke',
    },
};
