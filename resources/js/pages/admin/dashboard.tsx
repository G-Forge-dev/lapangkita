import { Head, Link, router } from '@inertiajs/react';
import { CalendarClock, Check, Clock, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import BookingStatusBadge from '@/components/booking-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDate, formatHour } from '@/lib/booking';
import { dashboard } from '@/routes/admin';
import {
    cancel as cancelBooking,
    confirm as confirmBooking,
} from '@/routes/admin/bookings';
import { create, destroy, edit } from '@/routes/admin/facilities';
import type { Booking, Facility } from '@/types';

type Props = {
    pending: Booking[];
    bookings: Booking[];
    facilities: Facility[];
    filter: string;
    confirmedCount: number;
};

export default function AdminDashboard({
    pending,
    bookings,
    facilities,
    filter,
    confirmedCount,
}: Props) {
    const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(
        null,
    );
    const [facilityToDelete, setFacilityToDelete] = useState<Facility | null>(
        null,
    );

    function applyFilter(value: string) {
        router.get(dashboard.url(), value === 'all' ? {} : { status: value }, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }

    function handleConfirm(booking: Booking) {
        router.visit(confirmBooking(booking.id), { preserveScroll: true });
    }

    function handleCancel() {
        if (!bookingToCancel) {
            return;
        }

        router.visit(cancelBooking(bookingToCancel.id), {
            preserveScroll: true,
            onSuccess: () => setBookingToCancel(null),
            onError: () => setBookingToCancel(null),
        });
    }

    function handleDeleteFacility() {
        if (!facilityToDelete) {
            return;
        }

        router.visit(destroy(facilityToDelete.id), {
            preserveScroll: true,
            onSuccess: () => setFacilityToDelete(null),
            onError: () => setFacilityToDelete(null),
        });
    }

    return (
        <>
            <Head title="Dashboard Admin" />

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6">
                <div className="bg-ink p-6 text-paper sm:p-8">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                            <h1 className="font-display text-[clamp(2.4rem,4vw,3.6rem)] leading-none font-extrabold tracking-[-0.04em]">
                                Dashboard Admin
                            </h1>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-paper/60">
                                Pantau antrean konfirmasi, seluruh booking, dan
                                fasilitas LapangKita dari satu tempat.
                            </p>
                        </div>
                        <span className="w-fit border border-paper/20 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-paper/70 uppercase">
                            Pusat operasi
                        </span>
                    </div>

                    <div className="mt-8 grid grid-cols-3 divide-x divide-paper/15 border-t border-paper/15 pt-6">
                        <div className="pr-4">
                            <p className="font-display text-4xl font-extrabold text-clay sm:text-5xl">
                                {pending.length}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold tracking-[0.14em] text-paper/55 uppercase sm:text-xs">
                                Menunggu
                            </p>
                        </div>
                        <div className="px-4">
                            <p className="font-display text-4xl font-extrabold text-sage sm:text-5xl">
                                {confirmedCount}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold tracking-[0.14em] text-paper/55 uppercase sm:text-xs">
                                Dikonfirmasi
                            </p>
                        </div>
                        <div className="pl-4">
                            <p className="font-display text-4xl font-extrabold text-paper sm:text-5xl">
                                {facilities.length}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold tracking-[0.14em] text-paper/55 uppercase sm:text-xs">
                                Fasilitas
                            </p>
                        </div>
                    </div>
                </div>

                <Card className="gap-4 rounded-none border-ink/15 py-0">
                    <CardHeader className="border-b border-ink/10 px-5 py-5">
                        <CardTitle className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-[-0.03em]">
                            <Clock className="size-4 text-amber-600" />
                            Menunggu Konfirmasi
                        </CardTitle>
                        <CardDescription className="text-sm text-smoke">
                            Booking di bawah ini menunggu konfirmasi admin.
                            Konfirmasi atau batalkan.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 px-5 py-5">
                        {pending.length === 0 ? (
                            <p className="border border-dashed border-ink/20 p-6 text-center text-sm text-smoke">
                                Tidak ada booking yang menunggu konfirmasi.
                            </p>
                        ) : (
                            pending.map((booking) => (
                                <div
                                    key={booking.id}
                                    className="flex flex-col gap-3 border border-ink/15 p-4 lg:flex-row lg:items-center lg:justify-between"
                                >
                                    <div className="min-w-0 space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-medium">
                                                {booking.facility?.name}
                                            </p>
                                            <Badge variant="secondary">
                                                {booking.facility?.type}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-smoke">
                                            {booking.user?.name} ·{' '}
                                            {formatDate(booking.date)} ·{' '}
                                            {formatHour(booking.start_hour)}–
                                            {formatHour(booking.end_hour)} WIB
                                        </p>
                                        {booking.notes && (
                                            <p className="text-sm text-smoke">
                                                Catatan: {booking.notes}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() =>
                                                handleConfirm(booking)
                                            }
                                        >
                                            <Check className="size-4" />
                                            Konfirmasi
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() =>
                                                setBookingToCancel(booking)
                                            }
                                        >
                                            <X className="size-4" />
                                            Batalkan
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>

                <Card className="gap-4 rounded-none border-ink/15 py-0">
                    <CardHeader className="gap-3 px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="font-display text-2xl font-extrabold tracking-[-0.03em]">
                                    Semua Booking
                                </CardTitle>
                                <CardDescription className="text-sm text-smoke">
                                    Riwayat seluruh booking pengguna.
                                </CardDescription>
                            </div>
                            <Select
                                value={filter === '' ? 'all' : filter}
                                onValueChange={applyFilter}
                            >
                                <SelectTrigger className="w-[170px]">
                                    <SelectValue placeholder="Filter status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua status
                                    </SelectItem>
                                    <SelectItem value="pending">
                                        Menunggu
                                    </SelectItem>
                                    <SelectItem value="confirmed">
                                        Dikonfirmasi
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                        Dibatalkan
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardHeader>
                    <CardContent className="px-5 py-5">
                        {bookings.length === 0 ? (
                            <p className="border border-dashed border-ink/20 p-6 text-center text-sm text-smoke">
                                Belum ada booking dengan status ini.
                            </p>
                        ) : (
                            <div className="divide-y border border-ink/15">
                                {bookings.map((booking) => (
                                    <div
                                        key={booking.id}
                                        className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="font-medium">
                                                    {booking.facility?.name}
                                                </p>
                                                <BookingStatusBadge
                                                    status={booking.status}
                                                />
                                            </div>
                                            <p className="mt-1 text-sm text-smoke">
                                                {booking.user?.name} ·{' '}
                                                {formatDate(booking.date)} ·{' '}
                                                {formatHour(booking.start_hour)}
                                                –{formatHour(booking.end_hour)}{' '}
                                                WIB
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 gap-2">
                                            {booking.status === 'pending' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        handleConfirm(booking)
                                                    }
                                                >
                                                    Konfirmasi
                                                </Button>
                                            )}
                                            {booking.status !== 'cancelled' && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setBookingToCancel(
                                                            booking,
                                                        )
                                                    }
                                                >
                                                    Batalkan
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="gap-4 rounded-none border-ink/15 py-0">
                    <CardHeader className="gap-3 px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="font-display text-2xl font-extrabold tracking-[-0.03em]">
                                    Fasilitas
                                </CardTitle>
                                <CardDescription className="text-sm text-smoke">
                                    Tambah, ubah, atau hapus fasilitas.
                                </CardDescription>
                            </div>
                            <Button asChild size="sm">
                                <Link href={create()}>
                                    <Plus className="size-4" />
                                    Tambah fasilitas
                                </Link>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="px-5 py-5">
                        {facilities.length === 0 ? (
                            <p className="border border-dashed border-ink/20 p-6 text-center text-sm text-smoke">
                                Belum ada fasilitas.
                            </p>
                        ) : (
                            <div className="divide-y border border-ink/15">
                                {facilities.map((facility) => {
                                    const hasFutureBookings =
                                        (facility.future_bookings_count ?? 0) >
                                        0;

                                    return (
                                        <div
                                            key={facility.id}
                                            className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="font-medium">
                                                        {facility.name}
                                                    </p>
                                                    <Badge variant="secondary">
                                                        {facility.type}
                                                    </Badge>
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            facility.is_active
                                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                                                                : 'border-neutral-200 bg-neutral-100 text-neutral-500 dark:border-neutral-700 dark:bg-neutral-800'
                                                        }
                                                    >
                                                        {facility.is_active
                                                            ? 'Aktif'
                                                            : 'Nonaktif'}
                                                    </Badge>
                                                </div>
                                                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-smoke">
                                                    <span className="flex items-center gap-1.5">
                                                        <CalendarClock className="size-4" />
                                                        {formatHour(
                                                            facility.open_hour,
                                                        )}
                                                        –
                                                        {formatHour(
                                                            facility.close_hour,
                                                        )}{' '}
                                                        WIB
                                                    </span>
                                                    {hasFutureBookings && (
                                                        <span>
                                                            {
                                                                facility.future_bookings_count
                                                            }{' '}
                                                            booking aktif
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 gap-2">
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={edit(facility.id)}
                                                    >
                                                        Ubah
                                                    </Link>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive hover:text-destructive"
                                                    disabled={hasFutureBookings}
                                                    title={
                                                        hasFutureBookings
                                                            ? 'Batalkan booking aktif terlebih dahulu'
                                                            : 'Hapus fasilitas'
                                                    }
                                                    onClick={() =>
                                                        setFacilityToDelete(
                                                            facility,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog
                open={bookingToCancel !== null}
                onOpenChange={(open) => !open && setBookingToCancel(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Batalkan booking?</DialogTitle>
                        <DialogDescription>
                            Booking {bookingToCancel?.user?.name} pada{' '}
                            {bookingToCancel &&
                                formatDate(bookingToCancel.date)}{' '}
                            akan dibatalkan dan slotnya dibebaskan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Kembali</Button>
                        </DialogClose>
                        <Button variant="destructive" onClick={handleCancel}>
                            Ya, batalkan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={facilityToDelete !== null}
                onOpenChange={(open) => !open && setFacilityToDelete(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus fasilitas?</DialogTitle>
                        <DialogDescription>
                            {facilityToDelete?.name} akan dihapus permanen.
                            Tindakan ini tidak bisa dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Kembali</Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteFacility}
                        >
                            Ya, hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard Admin',
            href: dashboard(),
        },
    ],
};
