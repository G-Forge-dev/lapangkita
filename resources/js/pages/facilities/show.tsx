import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Info,
} from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { addDays, formatDate, formatHour, statusMeta } from '@/lib/booking';
import { facilityImage } from '@/lib/facility-image';
import { cn } from '@/lib/utils';
import { store } from '@/routes/bookings';
import { index as facilitiesIndex, show } from '@/routes/facilities';
import { login, register } from '@/routes';
import type { BookingStatus, Facility } from '@/types';

type ScheduleBooking = {
    id: number;
    start_hour: number;
    end_hour: number;
    status: Extract<BookingStatus, 'pending' | 'confirmed'>;
    is_mine: boolean;
};

type Props = {
    facility: Facility;
    date: string;
    bookings: ScheduleBooking[];
    today: string;
    nowHour: number;
};

const slotStyles: Record<ScheduleBooking['status'], string> = {
    confirmed: 'border-court/20 bg-court/10 text-ink',
    pending: 'border-clay/40 bg-clay/10 text-ink',
};

function BookingForm({
    facility,
    date,
    firstAvailableHour,
}: {
    facility: Facility;
    date: string;
    firstAvailableHour: number;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        facility_id: facility.id,
        date,
        start_hour: firstAvailableHour,
        end_hour: Math.min(firstAvailableHour + 2, facility.close_hour),
        notes: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();

        post(store.url(), {
            preserveScroll: true,
            onSuccess: () => reset('notes'),
        });
    }

    return (
        <div className="border border-ink/15 bg-card">
            <div className="bg-court p-5 text-paper">
                <p className="font-display text-2xl font-extrabold tracking-[-0.03em]">
                    Pesan slot
                </p>
                <p className="mt-1 text-sm leading-6 text-paper/85">
                    Maksimal 4 jam. Konfirmasi dikirim lewat email.
                </p>
            </div>

            <div className="p-5">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-2">
                            <Label htmlFor="start_hour">Mulai</Label>
                            <Select
                                value={String(data.start_hour)}
                                onValueChange={(value) => {
                                    const startHour = Number(value);

                                    setData({
                                        ...data,
                                        start_hour: startHour,
                                        end_hour: Math.min(
                                            Math.max(
                                                data.end_hour,
                                                startHour + 1,
                                            ),
                                            startHour + 4,
                                            facility.close_hour,
                                        ),
                                    });
                                }}
                            >
                                <SelectTrigger
                                    id="start_hour"
                                    className="w-full bg-paper"
                                >
                                    <SelectValue placeholder="Pilih jam" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from(
                                        {
                                            length:
                                                facility.close_hour -
                                                firstAvailableHour,
                                        },
                                        (_, index) =>
                                            firstAvailableHour + index,
                                    ).map((hour) => (
                                        <SelectItem
                                            key={hour}
                                            value={String(hour)}
                                        >
                                            {formatHour(hour)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="end_hour">Selesai</Label>
                            <Select
                                value={String(data.end_hour)}
                                onValueChange={(value) =>
                                    setData('end_hour', Number(value))
                                }
                            >
                                <SelectTrigger
                                    id="end_hour"
                                    className="w-full bg-paper"
                                >
                                    <SelectValue placeholder="Pilih jam" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from(
                                        {
                                            length:
                                                Math.min(
                                                    data.start_hour + 4,
                                                    facility.close_hour,
                                                ) - data.start_hour,
                                        },
                                        (_, index) =>
                                            data.start_hour + 1 + index,
                                    ).map((hour) => (
                                        <SelectItem
                                            key={hour}
                                            value={String(hour)}
                                        >
                                            {formatHour(hour)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <InputError
                        message={
                            errors.start_hour ||
                            errors.end_hour ||
                            errors.facility_id ||
                            errors.date
                        }
                    />

                    <div className="grid gap-2">
                        <Label htmlFor="notes">Catatan (opsional)</Label>
                        <Textarea
                            id="notes"
                            value={data.notes}
                            onChange={(event) =>
                                setData('notes', event.target.value)
                            }
                            maxLength={300}
                            placeholder="Misalnya: latihan rutin tim kantor"
                            rows={3}
                            className="bg-paper"
                        />
                        <InputError message={errors.notes} />
                    </div>

                    <div className="border border-ink/10 bg-paper p-3 text-sm">
                        <p className="font-semibold">{formatDate(date)}</p>
                        <p className="mt-1 text-smoke">
                            {formatHour(data.start_hour)}–
                            {formatHour(data.end_hour)} WIB ·{' '}
                            {data.end_hour - data.start_hour} jam
                        </p>
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={processing}
                    >
                        {processing ? 'Memproses...' : 'Pesan sekarang'}
                    </Button>

                    <p className="text-center text-xs leading-5 text-smoke">
                        Dengan memesan, kamu setuju slot menunggu konfirmasi
                        admin.
                    </p>
                </form>
            </div>
        </div>
    );
}

function GuestBookingCta({ date }: { date: string }) {
    return (
        <div className="border border-ink/15 bg-ink text-paper">
            <div className="border-b border-paper/15 p-5">
                <p className="font-display text-2xl font-extrabold tracking-[-0.03em]">
                    Masuk untuk memesan
                </p>
                <p className="mt-2 text-sm leading-6 text-paper/60">
                    Jadwal bisa dilihat siapa saja. Untuk memesan slot, masuk ke
                    akun LapangKita terlebih dahulu.
                </p>
            </div>
            <div className="p-5">
                <div className="border border-paper/15 bg-paper/5 p-3 text-sm">
                    <p className="font-semibold">{formatDate(date)}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-paper/60">
                        <Clock3 className="size-4" />
                        Pilih jam setelah masuk
                    </p>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                    <Button
                        asChild
                        className="bg-paper text-ink hover:bg-ink hover:text-paper"
                    >
                        <Link href={login()}>
                            Masuk
                            <ArrowRight />
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        className="border-paper/30 bg-transparent text-paper hover:bg-paper/10 hover:text-paper"
                    >
                        <Link href={register()}>Buat akun baru</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function FacilityShow({
    facility,
    date,
    bookings,
    today,
    nowHour,
}: Props) {
    const { auth } = usePage().props;
    const isPastDate = date < today;
    const firstAvailableHour =
        date === today
            ? Math.max(facility.open_hour, nowHour + 1)
            : facility.open_hour;
    const hasAvailableSlot = firstAvailableHour < facility.close_hour;
    const hours = Array.from(
        { length: facility.close_hour - facility.open_hour },
        (_, index) => facility.open_hour + index,
    );

    function navigate(nextDate: string) {
        router.visit(show(facility.id, { query: { date: nextDate } }), {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={facility.name} />

            <div className="border-b border-ink/10 bg-paper">
                <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                    <Link
                        href={facilitiesIndex()}
                        className="inline-flex items-center gap-2 text-sm font-medium text-smoke transition hover:text-ink"
                    >
                        <ArrowLeft className="size-4" />
                        Semua fasilitas
                    </Link>
                </div>
            </div>

            <section className="bg-ink text-paper">
                <div className="mx-auto grid max-w-7xl lg:grid-cols-[1.08fr_0.92fr]">
                    <div className="relative min-h-[300px] overflow-hidden lg:min-h-[520px]">
                        <img
                            src={facilityImage(facility.type)}
                            alt={facility.name}
                            className="absolute inset-0 size-full object-cover"
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(17,17,15,0.65)_100%)]" />
                        <Badge className="absolute top-5 left-5 border-0 bg-paper/90 text-ink hover:bg-paper">
                            {facility.type}
                        </Badge>
                    </div>

                    <div className="flex flex-col justify-between gap-10 p-6 sm:p-10 lg:p-12">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                    variant="outline"
                                    className={
                                        facility.is_active
                                            ? 'border-paper/25 bg-transparent text-paper'
                                            : 'border-clay/40 bg-clay/10 text-ink'
                                    }
                                >
                                    {facility.is_active ? 'Aktif' : 'Nonaktif'}
                                </Badge>
                                <span className="text-xs text-paper/55">
                                    Waktu WIB
                                </span>
                            </div>

                            <h1 className="mt-5 max-w-xl font-display text-[clamp(2.8rem,5vw,4.8rem)] leading-[0.92] font-extrabold tracking-[-0.04em]">
                                {facility.name}
                            </h1>
                            <p className="mt-5 max-w-lg text-sm leading-6 text-paper/60">
                                {facility.description ??
                                    'Fasilitas siap dipakai untuk jadwal pilihanmu.'}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-5 border-t border-paper/15 pt-6">
                            <div>
                                <p className="text-xs font-medium tracking-wide text-paper/55">
                                    Jam operasional
                                </p>
                                <p className="mt-1 flex items-center gap-2 font-display text-lg font-bold">
                                    <Clock3 className="size-4 text-clay" />
                                    {formatHour(facility.open_hour)}–
                                    {formatHour(facility.close_hour)} WIB
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium tracking-wide text-paper/55">
                                    Pemesanan
                                </p>
                                <p className="mt-1 font-display text-lg font-bold">
                                    Per jam · maks. 4 jam
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
                    <div className="border border-ink/15 bg-card">
                        <div className="flex flex-col gap-5 border-b border-ink/10 p-5 sm:p-6">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em]">
                                        Jadwal harian
                                    </h2>
                                    <p className="mt-1 text-sm text-smoke">
                                        {formatDate(date)}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        aria-label="Hari sebelumnya"
                                        className="bg-paper"
                                        onClick={() =>
                                            navigate(addDays(date, -1))
                                        }
                                    >
                                        <ChevronLeft />
                                    </Button>
                                    <Input
                                        type="date"
                                        value={date}
                                        onChange={(event) => {
                                            if (event.target.value) {
                                                navigate(event.target.value);
                                            }
                                        }}
                                        className="w-[150px] bg-paper"
                                        aria-label="Pilih tanggal"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        aria-label="Hari berikutnya"
                                        className="bg-paper"
                                        onClick={() =>
                                            navigate(addDays(date, 1))
                                        }
                                    >
                                        <ChevronRight />
                                    </Button>
                                    {date !== today && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => navigate(today)}
                                        >
                                            Hari ini
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-xs text-smoke">
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 border border-ink/20 bg-paper" />
                                    Kosong
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 bg-clay/30" />
                                    Menunggu
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 border border-court/30 bg-court/10" />
                                    Dikonfirmasi
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 bg-court" />
                                    Booking saya
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2 p-5 sm:p-6">
                            {hours.map((hour) => {
                                const slot = bookings.find(
                                    (booking) =>
                                        booking.start_hour <= hour &&
                                        booking.end_hour > hour,
                                );
                                const isPast =
                                    date === today && hour <= nowHour;
                                const isStart = slot?.start_hour === hour;

                                return (
                                    <div
                                        key={hour}
                                        className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-stretch gap-3"
                                    >
                                        <div className="pt-2.5 text-right font-display text-xs font-semibold text-smoke tabular-nums">
                                            {formatHour(hour)}
                                        </div>
                                        <div
                                            className={cn(
                                                'border px-3 py-2.5',
                                                slot
                                                    ? slotStyles[slot.status]
                                                    : 'border-dashed border-ink/15 bg-paper',
                                                !slot &&
                                                    isPast &&
                                                    'bg-ink/[0.03] text-smoke',
                                            )}
                                        >
                                            {slot ? (
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-sm font-semibold">
                                                        {
                                                            statusMeta[
                                                                slot.status
                                                            ].label
                                                        }
                                                    </span>
                                                    {slot.is_mine && (
                                                        <span className="bg-court px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-paper uppercase">
                                                            Booking saya
                                                        </span>
                                                    )}
                                                    {isStart ? (
                                                        <span className="ml-auto flex items-center gap-1.5 text-xs opacity-70">
                                                            <CalendarDays className="size-3.5" />
                                                            {formatHour(
                                                                slot.start_hour,
                                                            )}
                                                            –
                                                            {formatHour(
                                                                slot.end_hour,
                                                            )}
                                                        </span>
                                                    ) : (
                                                        <span className="ml-auto text-xs opacity-60">
                                                            Lanjutan slot
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-sm text-smoke">
                                                    {isPast
                                                        ? 'Sudah lewat'
                                                        : 'Kosong'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-4 lg:sticky lg:top-20">
                        {!facility.is_active ? (
                            <div className="border border-clay/40 bg-clay/10 p-5">
                                <Info className="size-5 text-clay" />
                                <p className="mt-3 font-display text-xl font-bold">
                                    Fasilitas sedang nonaktif
                                </p>
                                <p className="mt-1 text-sm leading-6 text-smoke">
                                    Fasilitas ini belum bisa dipesan. Silakan
                                    pilih fasilitas lain.
                                </p>
                            </div>
                        ) : isPastDate ? (
                            <div className="border border-ink/15 bg-card p-5">
                                <Info className="size-5 text-smoke" />
                                <p className="mt-3 font-display text-xl font-bold">
                                    Tanggal sudah lewat
                                </p>
                                <p className="mt-1 text-sm leading-6 text-smoke">
                                    Pilih tanggal hari ini atau setelahnya untuk
                                    membuat booking.
                                </p>
                            </div>
                        ) : !hasAvailableSlot ? (
                            <div className="border border-ink/15 bg-card p-5">
                                <Info className="size-5 text-smoke" />
                                <p className="mt-3 font-display text-xl font-bold">
                                    Tidak ada slot tersisa hari ini
                                </p>
                                <p className="mt-1 text-sm leading-6 text-smoke">
                                    Semua jam untuk hari ini sudah terlewat.
                                    Coba pilih tanggal lain.
                                </p>
                            </div>
                        ) : auth.user ? (
                            <BookingForm
                                key={`${date}-${firstAvailableHour}`}
                                facility={facility}
                                date={date}
                                firstAvailableHour={firstAvailableHour}
                            />
                        ) : (
                            <GuestBookingCta date={date} />
                        )}

                        <div className="border border-ink/15 bg-paper p-5 text-xs leading-5 text-smoke">
                            Slot pending dan confirmed sama-sama mengunci
                            jadwal. Pembatalan membebaskan slot untuk pengguna
                            lain.
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
