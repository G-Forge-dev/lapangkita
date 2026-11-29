import { Head, Link, router } from '@inertiajs/react';
import {
    Building2,
    CalendarCheck2,
    CalendarClock,
    Check,
    Clock,
    Plus,
    Trash2,
    X,
} from 'lucide-react';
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

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Dashboard Admin
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Kelola booking dan fasilitas LapangKita.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                    <Card className="gap-2 py-4">
                        <CardContent className="flex items-center gap-3 px-4">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                <Clock className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold">
                                    {pending.length}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Menunggu konfirmasi
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="gap-2 py-4">
                        <CardContent className="flex items-center gap-3 px-4">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                <CalendarCheck2 className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold">
                                    {confirmedCount}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Booking dikonfirmasi
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="gap-2 py-4">
                        <CardContent className="flex items-center gap-3 px-4">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                                <Building2 className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold">
                                    {facilities.length}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Fasilitas
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card className="gap-4 py-5">
                    <CardHeader className="px-5">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Clock className="size-4 text-amber-600" />
                            Menunggu Konfirmasi
                        </CardTitle>
                        <CardDescription>
                            Booking di bawah ini menunggu konfirmasi admin.
                            Konfirmasi atau batalkan.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 px-5">
                        {pending.length === 0 ? (
                            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                Tidak ada booking yang menunggu konfirmasi.
                            </p>
                        ) : (
                            pending.map((booking) => (
                                <div
                                    key={booking.id}
                                    className="flex flex-col gap-3 rounded-lg border p-3 lg:flex-row lg:items-center lg:justify-between"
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
                                        <p className="text-sm text-muted-foreground">
                                            {booking.user?.name} ·{' '}
                                            {formatDate(booking.date)} ·{' '}
                                            {formatHour(booking.start_hour)}–
                                            {formatHour(booking.end_hour)} WIB
                                        </p>
                                        {booking.notes && (
                                            <p className="text-sm text-muted-foreground">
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

                <Card className="gap-4 py-5">
                    <CardHeader className="gap-3 px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="text-base">
                                    Semua Booking
                                </CardTitle>
                                <CardDescription>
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
                    <CardContent className="px-5">
                        {bookings.length === 0 ? (
                            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                Belum ada booking dengan status ini.
                            </p>
                        ) : (
                            <div className="divide-y rounded-lg border">
                                {bookings.map((booking) => (
                                    <div
                                        key={booking.id}
                                        className="flex flex-col gap-3 p-3 lg:flex-row lg:items-center lg:justify-between"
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
                                            <p className="mt-1 text-sm text-muted-foreground">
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

                <Card className="gap-4 py-5">
                    <CardHeader className="gap-3 px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="text-base">
                                    Fasilitas
                                </CardTitle>
                                <CardDescription>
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
                    <CardContent className="px-5">
                        {facilities.length === 0 ? (
                            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                Belum ada fasilitas.
                            </p>
                        ) : (
                            <div className="divide-y rounded-lg border">
                                {facilities.map((facility) => {
                                    const hasFutureBookings =
                                        (facility.future_bookings_count ?? 0) >
                                        0;

                                    return (
                                        <div
                                            key={facility.id}
                                            className="flex flex-col gap-3 p-3 lg:flex-row lg:items-center lg:justify-between"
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
                                                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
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
