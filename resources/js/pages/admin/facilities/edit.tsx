import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import FacilityForm from '@/components/facility-form';
import { dashboard } from '@/routes/admin';
import { update } from '@/routes/admin/facilities';
import type { Facility } from '@/types';

export default function EditFacility({ facility }: { facility: Facility }) {
    return (
        <>
            <Head title={`Ubah ${facility.name}`} />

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
                        Ubah fasilitas
                    </h1>
                    <p className="mt-1 text-sm text-smoke">
                        Perbarui informasi {facility.name}.
                    </p>
                </div>

                <FacilityForm
                    url={update.url(facility.id)}
                    method="put"
                    facility={facility}
                />
            </div>
        </>
    );
}

EditFacility.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard Admin',
            href: dashboard(),
        },
        {
            title: 'Ubah Fasilitas',
            href: dashboard(),
        },
    ],
};
