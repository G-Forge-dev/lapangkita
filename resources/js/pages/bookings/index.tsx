import { Head, Link, router } from '@inertiajs/react';
import { CalendarDays, Clock3, Ticket } from 'lucide-react';
import { useState } from 'react';
import BookingStatusBadge from '@/components/booking-status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { facilityImage } from '@/lib/facility-image';
import { formatDate, formatHour } from '@/lib/booking';
import { cancel } from '@/routes/bookings';
import { index as facilitiesIndex, show } from '@/routes/facilities';
import type { Booking } from '@/types';

export default function BookingsIndex({ bookings }: { bookings: Booking[] }) {
    const [selected, setSelected] = useState<Booking | null>(null);

    function confirmCancel() {
        if (!selected) {
            return;
        }

        router.visit(cancel(selected.id), {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
            onError: () => setSelected(null),
        });
    }

    return (
        <>
            <Head title="Booking Saya" />

            <section className="border-b border-ink/10 bg-paper">
                <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto] md:items-end lg:px-8 lg:py-16">
                    <div>
                        <h1 className="font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.9] font-extrabold tracking-[-0.04em]">
                            Booking Saya
                        </h1>
                        <p className="mt-4 max-w-xl text-sm leading-6 text-smoke">
                            Semua slot yang pernah kamu pegang. Booking yang
                            masih menunggu atau dikonfirmasi bisa dibatalkan
                            kapan saja.
                        </p>
                    </div>
                    <Button asChild variant="outline" className="w-fit">
                        <Link href={facilitiesIndex()}>
                            Cari fasilitas
                            <Ticket />
                        </Link>
                    </Button>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                {bookings.length === 0 ? (
                    <div className="border border-dashed border-ink/20 py-20 text-center">
                        <Ticket className="mx-auto size-8 text-smoke" />
                        <p className="mt-4 font-display text-2xl font-bold">
                            Belum ada booking
                        </p>
                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-smoke">
                            Mulai dengan memilih fasilitas dan slot yang
                            tersedia.
                        </p>
                        <Button asChild className="mt-6">
                            <Link href={facilitiesIndex()}>Cari fasilitas</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map((booking) => {
                            const canCancel =
                                booking.status === 'pending' ||
                                booking.status === 'confirmed';

                            return (
                                <article
                                    key={booking.id}
                                    className="grid border border-ink/15 bg-card md:grid-cols-[170px_minmax(0,1fr)_auto]"
                                >
                                    <Link
                                        href={show(booking.facility_id)}
                                        className="group relative hidden overflow-hidden bg-ink md:block"
                                    >
                                        <img
                                            src={facilityImage(
                                                booking.facility?.type ?? '',
                                            )}
                                            alt={booking.facility?.name ?? ''}
                                            className="size-full object-cover transition duration-700 group-hover:scale-105"
                                        />
                                    </Link>

                                    <div className="p-5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Link
                                                href={show(booking.facility_id)}
                                                className="font-display text-2xl font-extrabold tracking-[-0.02em] hover:text-court"
                                            >
                                                {booking.facility?.name ??
                                                    'Fasilitas'}
                                            </Link>
                                            <BookingStatusBadge
                                                status={booking.status}
                                            />
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-smoke">
                                            <span className="flex items-center gap-1.5">
                                                <CalendarDays className="size-4" />
                                                {formatDate(booking.date)}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Clock3 className="size-4" />
                                                {formatHour(booking.start_hour)}
                                                –{formatHour(booking.end_hour)}{' '}
                                                WIB
                                            </span>
                                        </div>

                                        {booking.notes && (
                                            <p className="mt-4 max-w-2xl bg-ink/[0.04] px-3 py-2 text-sm leading-6 text-smoke italic">
                                                {booking.notes}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center border-t border-ink/10 p-5 md:border-t-0 md:border-l">
                                        {canCancel ? (
                                            <Button
                                                variant="outline"
                                                className="w-full text-destructive hover:text-destructive md:w-auto"
                                                onClick={() =>
                                                    setSelected(booking)
                                                }
                                            >
                                                Batalkan
                                            </Button>
                                        ) : (
                                            <span className="text-sm text-smoke">
                                                —
                                            </span>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            <Dialog
                open={selected !== null}
                onOpenChange={(open) => !open && setSelected(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Batalkan booking?</DialogTitle>
                        <DialogDescription>
                            Slot {selected && formatHour(selected.start_hour)}–
                            {selected && formatHour(selected.end_hour)} WIB pada{' '}
                            {selected && formatDate(selected.date)} akan
                            dibebaskan dan bisa dipesan orang lain.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Kembali</Button>
                        </DialogClose>
                        <Button variant="destructive" onClick={confirmCancel}>
                            Ya, batalkan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
