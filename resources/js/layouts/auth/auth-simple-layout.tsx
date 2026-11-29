import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import BrandMark from '@/components/brand-mark';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh bg-paper text-ink lg:grid-cols-[1.05fr_0.95fr]">
            <aside className="relative hidden overflow-hidden bg-ink lg:flex">
                <img
                    src="/images/hero.webp"
                    alt=""
                    className="absolute inset-0 size-full object-cover opacity-40 grayscale"
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(17,17,15,0.96)_10%,rgba(17,17,15,0.72)_55%,rgba(31,59,255,0.55)_100%)]" />

                <div className="relative z-10 flex w-full flex-col justify-between p-10 xl:p-14">
                    <Link
                        href={home()}
                        className="flex w-fit items-center gap-2.5 text-paper"
                    >
                        <BrandMark />
                        <span className="font-display text-xl font-extrabold tracking-[-0.03em]">
                            LapangKita
                        </span>
                    </Link>

                    <div className="max-w-lg">
                        <p className="font-display text-5xl leading-[0.96] font-extrabold tracking-[-0.04em] text-paper xl:text-6xl">
                            Main lebih sering.
                            <br />
                            <span className="text-court-light">
                                Urus slotnya sekali.
                            </span>
                        </p>
                        <p className="mt-6 max-w-md text-sm leading-6 text-paper/60">
                            Lapangan futsal, basket, dan ruang rapat dalam satu
                            tempat. Pilih jam, pegang slot, biar admin yang
                            mengonfirmasi.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-2">
                            {['Futsal', 'Basket', 'Ruang rapat', 'Aula'].map(
                                (item) => (
                                    <span
                                        key={item}
                                        className="border border-paper/20 px-3 py-1.5 text-xs font-medium tracking-wide text-paper/80"
                                    >
                                        {item}
                                    </span>
                                ),
                            )}
                        </div>
                    </div>

                    <p className="text-xs text-paper/55">
                        LapangKita · Booking fasilitas tanpa rebutan slot
                    </p>
                </div>
            </aside>

            <main className="flex flex-col">
                <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5 lg:hidden">
                    <Link href={home()} className="flex items-center gap-2.5">
                        <BrandMark />
                        <span className="font-display text-lg font-extrabold tracking-[-0.03em]">
                            LapangKita
                        </span>
                    </Link>
                    <Link
                        href={home()}
                        className="text-sm font-medium text-smoke"
                    >
                        Beranda
                    </Link>
                </div>

                <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
                    <div className="w-full max-w-md">
                        <Link
                            href={home()}
                            className="mb-8 hidden w-fit items-center gap-2 text-sm font-medium text-smoke transition hover:text-ink lg:flex"
                        >
                            <ArrowLeft className="size-4" />
                            Kembali ke beranda
                        </Link>

                        <h1 className="font-display text-4xl leading-[1.02] font-extrabold tracking-[-0.04em] text-ink">
                            {title}
                        </h1>
                        {description && (
                            <p className="mt-3 text-sm leading-6 text-smoke">
                                {description}
                            </p>
                        )}

                        <div className="mt-8">{children}</div>
                    </div>
                </div>
            </main>
        </div>
    );
}
