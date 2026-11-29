import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import FacilityForm from '@/components/facility-form';
import { dashboard } from '@/routes/admin';
import { create, store } from '@/routes/admin/facilities';

export default function CreateFacility() {
    return (
        <>
            <Head title="Tambah Fasilitas" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <Link
                        href={dashboard()}
                        className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke dashboard
                    </Link>
                    <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em]">
                        Tambah fasilitas
                    </h1>
                    <p className="mt-1 text-sm text-smoke">
                        Lengkapi informasi fasilitas yang akan dipesan pengguna.
                    </p>
                </div>

                <FacilityForm url={store.url()} method="post" />
            </div>
        </>
    );
}

CreateFacility.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard Admin',
            href: dashboard(),
        },
        {
            title: 'Tambah Fasilitas',
            href: create(),
        },
    ],
};
