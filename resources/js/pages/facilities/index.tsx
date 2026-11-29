import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { facilityImage } from '@/lib/facility-image';
import { formatHour } from '@/lib/booking';
import { show } from '@/routes/facilities';
import type { Facility } from '@/types';

export default function FacilitiesIndex({
    facilities,
}: {
    facilities: Facility[];
}) {
    const [filter, setFilter] = useState('Semua');
    const types = ['Semua', ...new Set(facilities.map((item) => item.type))];
    const visible =
        filter === 'Semua'
            ? facilities
            : facilities.filter((item) => item.type === filter);

    return (
        <>
            <Head title="Fasilitas" />

            <section className="border-b border-ink/10 bg-paper">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:items-end lg:px-8 lg:py-20">
                    <h1 className="max-w-3xl font-display text-[clamp(3rem,6vw,5.5rem)] leading-[0.9] font-extrabold tracking-[-0.04em]">
                        Pilih tempat.
                        <br />
                        <span className="text-court">Pegang waktunya.</span>
                    </h1>

                    <div className="border-l-2 border-court pl-5">
                        <p className="text-sm leading-6 text-smoke">
                            Semua fasilitas di bawah sudah aktif dan bisa
                            dipesan. Cek jam buka, lihat jadwal harian, lalu
                            pilih slot yang pas.
                        </p>
                        <p className="mt-3 text-xs font-semibold tracking-[0.14em] text-ink uppercase">
                            {facilities.length} fasilitas aktif
                        </p>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                <div className="flex flex-wrap items-center gap-2 border-b border-ink/10 pb-6">
                    {types.map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => setFilter(type)}
                            className={
                                filter === type
                                    ? 'border border-ink bg-ink px-4 py-2 text-xs font-semibold tracking-wide text-paper'
                                    : 'border border-ink/15 bg-transparent px-4 py-2 text-xs font-semibold tracking-wide text-smoke transition hover:border-ink/40 hover:text-ink'
                            }
                        >
                            {type}
                        </button>
                    ))}
                </div>

                {visible.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="font-display text-2xl font-bold">
                            Belum ada fasilitas untuk tipe ini.
                        </p>
                        <Button
                            variant="outline"
                            className="mt-4"
                            onClick={() => setFilter('Semua')}
                        >
                            Lihat semua
                        </Button>
                    </div>
                ) : (
                    <div className="mt-8 grid gap-5 md:grid-cols-2">
                        {visible.map((facility, index) => (
                            <Link
                                key={facility.id}
                                href={show(facility.id)}
                                className="group flex flex-col border border-ink/15 bg-card focus-visible:ring-2 focus-visible:ring-court focus-visible:outline-none"
                            >
                                <div
                                    className={`relative overflow-hidden bg-ink ${index % 3 === 0 ? 'aspect-[16/9]' : 'aspect-[16/10]'}`}
                                >
                                    <img
                                        src={facilityImage(facility.type)}
                                        alt={facility.name}
                                        className="size-full object-cover transition duration-700 group-hover:scale-[1.04]"
                                        loading="lazy"
                                    />
                                    <Badge className="absolute top-4 left-4 border-0 bg-paper/90 text-ink hover:bg-paper">
                                        {facility.type}
                                    </Badge>
                                    <span className="absolute top-4 right-4 flex size-9 items-center justify-center border border-paper/30 bg-ink/40 text-paper transition group-hover:bg-court">
                                        <ArrowUpRight className="size-4" />
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col p-5 sm:p-6">
                                    <div className="flex items-start justify-between gap-4">
                                        <h2 className="font-display text-3xl leading-none font-extrabold tracking-[-0.03em]">
                                            {facility.name}
                                        </h2>
                                        <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-smoke">
                                            <Clock3 className="size-3.5" />
                                            {formatHour(facility.open_hour)}–
                                            {formatHour(facility.close_hour)}
                                        </span>
                                    </div>

                                    <p className="mt-4 line-clamp-2 max-w-prose text-sm leading-6 text-smoke">
                                        {facility.description ??
                                            'Fasilitas siap dipakai untuk jadwal pilihanmu.'}
                                    </p>

                                    <div className="mt-auto flex items-center justify-between border-t border-ink/10 pt-4">
                                        <span className="flex items-center gap-1.5 text-xs text-smoke">
                                            <span className="size-1.5 rounded-full bg-emerald-500" />
                                            Aktif · WIB
                                        </span>
                                        <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                                            Lihat jadwal
                                            <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}
