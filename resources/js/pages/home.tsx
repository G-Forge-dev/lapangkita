import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    Check,
    Clock3,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { facilityImage } from '@/lib/facility-image';
import { formatHour } from '@/lib/booking';
import { index as facilitiesIndex, show } from '@/routes/facilities';
import { login, register } from '@/routes';
import type { Facility } from '@/types';

const tickerItems = [
    'Lapangan futsal',
    'Lapangan basket',
    'Ruang rapat',
    'Aula',
    'Booking per jam',
];

const steps = [
    {
        title: 'Pilih tempat dan tanggal',
        body: 'Lihat semua fasilitas dan jam bukanya. Tentukan hari main atau rapat kamu.',
    },
    {
        title: 'Ambil rentang jam yang pas',
        body: 'Pilih jam mulai dan selesai, maksimal empat jam. Slot yang sudah terisi langsung terlihat.',
    },
    {
        title: 'Tunggu konfirmasi admin',
        body: 'Booking masuk sebagai menunggu. Admin mengonfirmasi, lalu slot resmi jadi milikmu.',
    },
];

function Ticker() {
    return (
        <div className="overflow-hidden border-y border-ink/20 bg-ink text-paper">
            <p className="sr-only">
                Futsal, basket, ruang rapat, aula, booking per jam.
            </p>
            <div className="animate-ticker flex w-max" aria-hidden="true">
                {[0, 1].map((copy) => (
                    <div key={copy} className="flex items-center">
                        {tickerItems.map((item) => (
                            <span
                                key={`${copy}-${item}`}
                                className="flex items-center gap-6 px-6 py-3 font-display text-xs font-bold tracking-[0.16em] uppercase"
                            >
                                {item}
                                <span className="size-1.5 rounded-full bg-clay" />
                            </span>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

function FacilityCard({
    facility,
    className = '',
}: {
    facility: Facility;
    className?: string;
}) {
    return (
        <Link
            href={show(facility.id)}
            className={`group relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden border border-ink/15 bg-ink p-5 text-paper focus-visible:ring-2 focus-visible:ring-court focus-visible:outline-none ${className}`}
        >
            <img
                src={facilityImage(facility.type)}
                alt={facility.name}
                className="absolute inset-0 -z-20 size-full object-cover transition duration-700 group-hover:scale-105"
                loading="lazy"
            />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(17,17,15,0.05)_25%,rgba(17,17,15,0.9)_100%)]" />

            <div className="flex items-start justify-between gap-3">
                <Badge className="border-0 bg-paper/90 text-ink hover:bg-paper">
                    {facility.type}
                </Badge>
                <span className="flex size-10 items-center justify-center border border-paper/30 bg-ink/20 transition group-hover:bg-court group-hover:text-paper">
                    <ArrowUpRight className="size-4" />
                </span>
            </div>

            <div className="mt-auto pt-16">
                <h3 className="font-display text-3xl font-extrabold tracking-[-0.03em]">
                    {facility.name}
                </h3>
                <div className="mt-2 flex items-center gap-2 text-sm text-paper/70">
                    <Clock3 className="size-4" />
                    {formatHour(facility.open_hour)}–
                    {formatHour(facility.close_hour)} WIB
                </div>
                <p className="mt-3 line-clamp-2 max-w-md text-sm leading-6 text-paper/75">
                    {facility.description ??
                        'Fasilitas siap dipakai untuk jadwal pilihanmu.'}
                </p>
            </div>
        </Link>
    );
}

export default function Home({ facilities }: { facilities: Facility[] }) {
    const { auth } = usePage().props;
    const featured =
        facilities.find((item) => item.type === 'Lapangan Futsal') ??
        facilities[0];

    return (
        <>
            <Head title="Booking lapangan & ruang" />

            <section className="relative overflow-hidden bg-court text-paper">
                <div className="pointer-events-none absolute -top-40 -right-40 size-[34rem] rounded-full border border-paper/20" />
                <div className="pointer-events-none absolute -top-24 -right-24 size-[22rem] rounded-full border border-paper/15" />

                <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-end lg:gap-16 lg:px-8 lg:pt-20 lg:pb-20">
                    <div className="max-w-3xl">
                        <h1 className="font-display text-[clamp(3.2rem,7vw,6rem)] leading-[0.88] font-extrabold tracking-[-0.04em]">
                            Waktu main
                            <br />
                            jangan habis
                            <br />
                            <span className="text-paper">buat booking.</span>
                        </h1>

                        <p className="mt-7 max-w-xl text-base leading-7 text-paper/75 sm:text-lg">
                            Lapangan futsal, basket, dan ruang rapat dengan
                            jadwal yang jujur. Pilih slot, lihat konfirmasi,
                            lalu fokus ke permainan.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button
                                asChild
                                size="lg"
                                className="bg-paper text-ink hover:bg-ink hover:text-paper"
                            >
                                <Link href={facilitiesIndex()}>
                                    Cari lapangan
                                    <ArrowRight />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="lg"
                                variant="outline"
                                className="border-paper/40 bg-transparent text-paper hover:bg-paper/10 hover:text-paper"
                            >
                                <a href="#cara-kerja">Lihat cara kerja</a>
                            </Button>
                        </div>

                        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium tracking-wide text-paper/80">
                            <span className="flex items-center gap-2">
                                <ShieldCheck className="size-4" />
                                Slot tidak bentrok
                            </span>
                            <span className="flex items-center gap-2">
                                <Mail className="size-4" />
                                Notifikasi email
                            </span>
                            <span className="flex items-center gap-2">
                                <Clock3 className="size-4" />
                                Waktu WIB
                            </span>
                        </div>
                    </div>

                    <div className="relative pb-6 lg:pb-0">
                        <div className="relative aspect-[4/5] overflow-hidden border border-paper/25 bg-ink">
                            <img
                                src={
                                    featured
                                        ? facilityImage(featured.type)
                                        : '/images/futsal.webp'
                                }
                                alt="Bola futsal di atas rumput"
                                className="size-full object-cover"
                            />
                            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(17,17,15,0.88)_100%)]" />

                            <div className="absolute inset-x-4 bottom-4 border border-paper/25 bg-ink/80 p-4 backdrop-blur-sm">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-xs font-semibold tracking-[0.14em] text-paper/70 uppercase">
                                        Fasilitas pilihan
                                    </span>
                                    <Badge className="border-0 bg-clay text-ink hover:bg-clay">
                                        Tersedia
                                    </Badge>
                                </div>
                                <p className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em]">
                                    {featured?.name ?? 'Lapangan Futsal A'}
                                </p>
                                <div className="mt-1 flex items-center justify-between gap-3 text-sm text-paper/75">
                                    <span className="flex items-center gap-1.5">
                                        <CalendarDays className="size-4" />
                                        Jam operasional
                                    </span>
                                    <span>
                                        {featured
                                            ? `${formatHour(featured.open_hour)}–${formatHour(featured.close_hour)}`
                                            : '08:00–22:00'}{' '}
                                        WIB
                                    </span>
                                </div>
                                <Link
                                    href={
                                        featured
                                            ? show(featured.id)
                                            : facilitiesIndex()
                                    }
                                    className="mt-4 flex items-center justify-between border-t border-paper/15 pt-3 text-sm font-semibold text-paper transition hover:text-clay"
                                >
                                    Lihat jadwal
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            </div>
                        </div>

                        <div className="absolute -bottom-2 -left-4 hidden w-36 rotate-[-4deg] border-4 border-court bg-clay p-3 text-ink sm:block">
                            <p className="font-display text-sm leading-tight font-extrabold">
                                Tanpa rebutan slot.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <Ticker />

            <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
                <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
                    <h2 className="max-w-3xl font-display text-[clamp(2.4rem,4.5vw,4rem)] leading-[0.95] font-extrabold tracking-[-0.04em]">
                        Tempat main yang siap dipakai.
                    </h2>
                    <Button
                        asChild
                        variant="outline"
                        className="w-fit border-ink/20 bg-transparent"
                    >
                        <Link href={facilitiesIndex()}>
                            Lihat semua fasilitas
                            <ArrowUpRight />
                        </Link>
                    </Button>
                </div>

                <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
                    {facilities.map((facility, index) => (
                        <FacilityCard
                            key={facility.id}
                            facility={facility}
                            className={
                                index % 4 === 0
                                    ? 'lg:col-span-7 lg:min-h-[440px]'
                                    : index % 4 === 3
                                      ? 'lg:col-span-7'
                                      : 'lg:col-span-5'
                            }
                        />
                    ))}
                </div>
            </section>

            <section id="cara-kerja" className="scroll-mt-20 bg-ink text-paper">
                <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-8 lg:py-24">
                    <div>
                        <h2 className="max-w-lg font-display text-[clamp(2.4rem,4.5vw,4rem)] leading-[0.95] font-extrabold tracking-[-0.04em]">
                            Dari niat main sampai slot terkonfirmasi.
                        </h2>
                        <p className="mt-6 max-w-md text-sm leading-6 text-paper/60">
                            Tidak perlu chat admin untuk cek jadwal. Semua slot
                            yang terlihat di sini adalah slot yang benar-benar
                            dipakai atau masih kosong.
                        </p>
                        <Button
                            asChild
                            className="mt-8 bg-court text-paper hover:bg-court/90"
                        >
                            <Link href={facilitiesIndex()}>
                                Mulai dari fasilitas
                                <ArrowRight />
                            </Link>
                        </Button>
                    </div>

                    <ol className="divide-y divide-paper/15 border-y border-paper/15">
                        {steps.map((step, index) => (
                            <li
                                key={step.title}
                                className="grid gap-4 py-7 sm:grid-cols-[4rem_1fr]"
                            >
                                <span className="font-display text-4xl font-extrabold text-clay">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <div>
                                    <h3 className="font-display text-xl font-bold tracking-[-0.02em]">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 max-w-xl text-sm leading-6 text-paper/60">
                                        {step.body}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8 lg:py-24">
                <div className="relative border border-ink/15 bg-card p-4">
                    <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                        <div>
                            <p className="font-display text-lg font-bold">
                                {featured?.name ?? 'Lapangan Futsal A'}
                            </p>
                            <p className="text-xs text-smoke">
                                Contoh tampilan jadwal
                            </p>
                        </div>
                        <Badge variant="outline" className="border-ink/20">
                            Hari ini
                        </Badge>
                    </div>

                    <div className="mt-4 space-y-2">
                        {[
                            ['14:00', 'Kosong', 'free'],
                            ['15:00', 'Dikonfirmasi', 'confirmed'],
                            ['16:00', 'Dikonfirmasi', 'confirmed'],
                            ['17:00', 'Kosong', 'free'],
                            ['18:00', 'Menunggu', 'pending'],
                        ].map(([hour, label, status]) => (
                            <div
                                key={hour}
                                className="grid grid-cols-[3.5rem_1fr] items-center gap-3"
                            >
                                <span className="text-right text-xs font-medium text-smoke">
                                    {hour}
                                </span>
                                <div
                                    className={
                                        status === 'confirmed'
                                            ? 'border border-court/20 bg-court/10 px-3 py-2 text-sm font-medium'
                                            : status === 'pending'
                                              ? 'border border-clay/30 bg-clay/10 px-3 py-2 text-sm font-medium'
                                              : 'border border-dashed border-ink/15 px-3 py-2 text-sm text-smoke'
                                    }
                                >
                                    {label}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 border-t border-ink/10 pt-4 text-xs text-smoke">
                        Slot yang bertabrakan otomatis ditolak oleh sistem.
                    </div>
                </div>

                <div>
                    <h2 className="font-display text-[clamp(2.4rem,4.5vw,4rem)] leading-[0.95] font-extrabold tracking-[-0.04em]">
                        Jadwal yang jelas.
                        <br />
                        Konfirmasi yang pasti.
                    </h2>
                    <p className="mt-6 max-w-lg text-sm leading-6 text-smoke">
                        Setiap booking punya status yang bisa dibaca siapa saja:
                        menunggu, dikonfirmasi, atau dibatalkan. Tidak ada
                        tebak- tebakan lewat pesan pribadi.
                    </p>

                    <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
                        {[
                            'Slot yang bertabrakan ditolak sebelum tersimpan.',
                            'Email otomatis dikirim saat booking dibuat, dikonfirmasi, atau dibatalkan.',
                            'Pembatalan langsung membebaskan slot untuk orang lain.',
                            'Semua jam memakai WIB yang sama untuk semua orang.',
                        ].map((item) => (
                            <li
                                key={item}
                                className="flex items-start gap-3 py-4 text-sm leading-6"
                            >
                                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center bg-court text-paper">
                                    <Check className="size-3.5" />
                                </span>
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="border-y border-ink/15 bg-court/[0.06]">
                <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                    <p className="max-w-3xl font-display text-3xl leading-tight font-extrabold tracking-[-0.03em] md:text-4xl">
                        Untuk tim futsal, komunitas basket, dan rapat yang tidak
                        bisa mundur.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {['Tim & komunitas', 'Kantor', 'Turnamen kecil'].map(
                            (item) => (
                                <span
                                    key={item}
                                    className="border border-ink/20 bg-paper px-3 py-1.5 text-xs font-semibold"
                                >
                                    {item}
                                </span>
                            ),
                        )}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
                <div className="relative overflow-hidden bg-clay p-8 text-ink sm:p-12 lg:p-16">
                    <div className="pointer-events-none absolute -right-24 -bottom-32 size-[28rem] rounded-full border-[3rem] border-ink/10" />
                    <div className="relative max-w-3xl">
                        <h2 className="font-display text-[clamp(2.6rem,5vw,4.8rem)] leading-[0.9] font-extrabold tracking-[-0.04em]">
                            Slot bagus cepat habis.
                            <br />
                            Ambil sekarang.
                        </h2>
                        <p className="mt-5 max-w-xl text-sm leading-6 text-ink/70">
                            {auth.user
                                ? 'Pilih fasilitas, cek jadwal, lalu pegang slot yang pas untuk timmu.'
                                : 'Buat akun, pilih fasilitas, dan pegang waktunya. Booking pertama kamu tidak sampai satu menit.'}
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            {auth.user ? (
                                <Button
                                    asChild
                                    size="lg"
                                    className="bg-ink text-paper hover:bg-ink/90"
                                >
                                    <Link href={facilitiesIndex()}>
                                        Cari lapangan
                                        <ArrowRight />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        asChild
                                        size="lg"
                                        className="bg-ink text-paper hover:bg-ink/90"
                                    >
                                        <Link href={register()}>
                                            Buat akun
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="outline"
                                        className="border-ink/30 bg-transparent text-ink hover:bg-ink/10"
                                    >
                                        <Link href={login()}>
                                            Sudah punya akun? Masuk
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
