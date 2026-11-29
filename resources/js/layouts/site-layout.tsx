import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Menu } from 'lucide-react';
import { useState, type PropsWithChildren } from 'react';
import BrandMark from '@/components/brand-mark';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { UserMenuContent } from '@/components/user-menu-content';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/admin';
import { index as bookingsIndex } from '@/routes/bookings';
import { index as facilitiesIndex } from '@/routes/facilities';
import { login, logout } from '@/routes';
import { home } from '@/routes';
import { edit as profileEdit } from '@/routes/profile';

function SiteHeader() {
    const { auth } = usePage().props;
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const [menuOpen, setMenuOpen] = useState(false);
    const getInitials = useInitials();

    const navItems = [
        { label: 'Fasilitas', href: facilitiesIndex(), active: true },
        ...(auth.user
            ? [{ label: 'Booking Saya', href: bookingsIndex(), active: true }]
            : []),
        ...(auth.user?.role === 'admin'
            ? [{ label: 'Admin', href: dashboard(), active: true }]
            : []),
    ];

    return (
        <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <Link
                    href={home()}
                    className="flex items-center gap-2.5 text-ink"
                >
                    <BrandMark />
                    <span className="font-display text-[19px] font-extrabold tracking-[-0.03em]">
                        LapangKita
                    </span>
                </Link>

                <nav className="hidden items-center gap-7 md:flex">
                    {navItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={cn(
                                'text-sm font-medium text-smoke transition hover:text-ink',
                                item.active &&
                                    isCurrentOrParentUrl(item.href) &&
                                    'text-ink',
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                    <a
                        href="/#cara-kerja"
                        className="text-sm font-medium text-smoke transition hover:text-ink"
                    >
                        Cara kerja
                    </a>
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    {auth.user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="flex items-center gap-2 rounded-full border border-ink/15 bg-card py-1 pr-3 pl-1 text-sm font-medium transition hover:border-ink/30 focus-visible:ring-2 focus-visible:ring-court focus-visible:outline-none"
                                >
                                    <Avatar className="size-7">
                                        <AvatarImage
                                            src={auth.user.avatar}
                                            alt={auth.user.name}
                                        />
                                        <AvatarFallback className="bg-court text-[11px] font-bold text-paper">
                                            {getInitials(auth.user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="max-w-32 truncate">
                                        {auth.user.name}
                                    </span>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <UserMenuContent user={auth.user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <>
                            <Button
                                asChild
                                variant="ghost"
                                className="text-ink hover:bg-ink/5"
                            >
                                <Link href={login()}>Masuk</Link>
                            </Button>
                            <Button asChild>
                                <Link href={facilitiesIndex()}>
                                    Cari lapangan
                                    <ArrowUpRight />
                                </Link>
                            </Button>
                        </>
                    )}
                </div>

                <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                    <SheetTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            className="border-ink/20 bg-transparent md:hidden"
                            aria-label="Buka menu"
                        >
                            <Menu />
                        </Button>
                    </SheetTrigger>
                    <SheetContent
                        side="right"
                        className="border-l border-ink/10 bg-paper"
                    >
                        <SheetHeader className="border-b border-ink/10 px-4 pb-4 text-left">
                            <SheetTitle className="flex items-center gap-2 font-display text-lg font-extrabold">
                                <BrandMark className="size-7" />
                                LapangKita
                            </SheetTitle>
                        </SheetHeader>
                        <div className="flex flex-col gap-1 px-2">
                            {navItems.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="rounded-md px-3 py-3 text-sm font-medium hover:bg-ink/5"
                                >
                                    {item.label}
                                </Link>
                            ))}
                            <a
                                href="/#cara-kerja"
                                onClick={() => setMenuOpen(false)}
                                className="rounded-md px-3 py-3 text-sm font-medium hover:bg-ink/5"
                            >
                                Cara kerja
                            </a>
                            <div className="mt-3 border-t border-ink/10 pt-3">
                                {auth.user ? (
                                    <div className="space-y-1">
                                        <div className="px-3 py-2 text-xs text-smoke">
                                            Masuk sebagai {auth.user.name}
                                        </div>
                                        <Link
                                            href={bookingsIndex()}
                                            onClick={() => setMenuOpen(false)}
                                            className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-ink/5"
                                        >
                                            Booking Saya
                                        </Link>
                                        {auth.user.role === 'admin' && (
                                            <Link
                                                href={dashboard()}
                                                onClick={() =>
                                                    setMenuOpen(false)
                                                }
                                                className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-ink/5"
                                            >
                                                Admin
                                            </Link>
                                        )}
                                        <Link
                                            href={profileEdit()}
                                            onClick={() => setMenuOpen(false)}
                                            className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-ink/5"
                                        >
                                            Pengaturan
                                        </Link>
                                        <Link
                                            href={logout()}
                                            method="post"
                                            as="button"
                                            onClick={() => setMenuOpen(false)}
                                            className="block w-full rounded-md px-3 py-3 text-left text-sm font-medium hover:bg-ink/5"
                                        >
                                            Keluar
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-2 px-3 pb-2">
                                        <Button asChild variant="outline">
                                            <Link
                                                href={login()}
                                                onClick={() =>
                                                    setMenuOpen(false)
                                                }
                                            >
                                                Masuk
                                            </Link>
                                        </Button>
                                        <Button asChild>
                                            <Link
                                                href={facilitiesIndex()}
                                                onClick={() =>
                                                    setMenuOpen(false)
                                                }
                                            >
                                                Cari lapangan
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
    );
}

function SiteFooter() {
    return (
        <footer className="bg-ink text-paper">
            <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8">
                <div className="grid gap-10 border-b border-paper/15 pb-12 md:grid-cols-[1.4fr_1fr_1fr]">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <BrandMark />
                            <span className="font-display text-xl font-extrabold tracking-[-0.03em]">
                                LapangKita
                            </span>
                        </div>
                        <p className="mt-4 max-w-sm text-sm leading-6 text-paper/60">
                            Booking lapangan, ruang rapat, dan aula tanpa
                            rebutan slot. Jadwal jelas, konfirmasi pasti.
                        </p>
                    </div>

                    <div>
                        <p className="font-display text-sm font-bold text-paper/90">
                            Jelajahi
                        </p>
                        <div className="mt-3 flex flex-col gap-2 text-sm text-paper/60">
                            <Link
                                href={facilitiesIndex()}
                                className="w-fit transition hover:text-paper"
                            >
                                Fasilitas
                            </Link>
                            <a
                                href="/#cara-kerja"
                                className="w-fit transition hover:text-paper"
                            >
                                Cara kerja
                            </a>
                            <Link
                                href={login()}
                                className="w-fit transition hover:text-paper"
                            >
                                Masuk
                            </Link>
                        </div>
                    </div>

                    <div>
                        <p className="font-display text-sm font-bold text-paper/90">
                            Akun demo
                        </p>
                        <div className="mt-3 space-y-2 text-sm text-paper/60">
                            <p>
                                <span className="text-paper/55">Admin</span>
                                <br />
                                admin@lapangkita.test · password
                            </p>
                            <p>
                                <span className="text-paper/55">User</span>
                                <br />
                                user@lapangkita.test · password
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-4 pt-8 sm:flex-row sm:items-end sm:justify-between">
                    <p className="text-xs text-paper/55">
                        © {new Date().getFullYear()} LapangKita · Foto: Unsplash
                        · Waktu dalam WIB.
                    </p>
                    <BrandMark className="size-6" />
                </div>
            </div>
        </footer>
    );
}

export default function SiteLayout({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-svh flex-col bg-paper text-ink">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
        </div>
    );
}
