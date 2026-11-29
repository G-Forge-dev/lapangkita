import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import { formatHour } from '@/lib/booking';
import { dashboard } from '@/routes/admin';
import type { Facility } from '@/types';

type Props = {
    url: string;
    method: 'post' | 'put';
    facility?: Facility;
};

export default function FacilityForm({ url, method, facility }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: facility?.name ?? '',
        type: facility?.type ?? '',
        description: facility?.description ?? '',
        open_hour: String(facility?.open_hour ?? 8),
        close_hour: String(facility?.close_hour ?? 22),
        is_active: facility ? (facility.is_active ? '1' : '0') : '1',
    });

    function submit(event: FormEvent) {
        event.preventDefault();

        const options = { preserveScroll: true };

        if (method === 'put') {
            put(url, options);
        } else {
            post(url, options);
        }
    }

    return (
        <form onSubmit={submit} className="max-w-2xl">
            <Card className="gap-4 py-5">
                <CardHeader className="px-5">
                    <CardTitle className="font-display text-2xl font-extrabold tracking-[-0.03em]">
                        Informasi fasilitas
                    </CardTitle>
                    <CardDescription className="text-sm text-smoke">
                        Jam buka dan tutup menentukan slot yang bisa dipesan.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5 px-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="name">Nama fasilitas</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                placeholder="Lapangan Futsal A"
                                required
                                maxLength={100}
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="type">Tipe</Label>
                            <Input
                                id="type"
                                value={data.type}
                                onChange={(event) =>
                                    setData('type', event.target.value)
                                }
                                placeholder="Lapangan Futsal"
                                required
                                maxLength={50}
                            />
                            <InputError message={errors.type} />
                        </div>

                        <div className="flex items-end pb-1">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="is_active"
                                    checked={data.is_active === '1'}
                                    onCheckedChange={(checked) =>
                                        setData(
                                            'is_active',
                                            checked === true ? '1' : '0',
                                        )
                                    }
                                />
                                <Label htmlFor="is_active">
                                    Fasilitas aktif dan bisa dipesan
                                </Label>
                            </div>
                        </div>

                        <div className="grid gap-2 sm:col-span-2">
                            <Label htmlFor="description">
                                Deskripsi (opsional)
                            </Label>
                            <Textarea
                                id="description"
                                value={data.description}
                                onChange={(event) =>
                                    setData('description', event.target.value)
                                }
                                placeholder="Fasilitas ini memiliki..."
                                rows={3}
                                maxLength={500}
                            />
                            <InputError message={errors.description} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="open_hour">Jam buka</Label>
                            <Select
                                value={data.open_hour}
                                onValueChange={(value) =>
                                    setData({
                                        ...data,
                                        open_hour: value,
                                        close_hour:
                                            Number(data.close_hour) <=
                                            Number(value)
                                                ? String(Number(value) + 1)
                                                : data.close_hour,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="open_hour"
                                    className="w-full"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from(
                                        { length: 24 },
                                        (_, hour) => hour,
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
                            <InputError message={errors.open_hour} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="close_hour">Jam tutup</Label>
                            <Select
                                value={data.close_hour}
                                onValueChange={(value) =>
                                    setData('close_hour', value)
                                }
                            >
                                <SelectTrigger
                                    id="close_hour"
                                    className="w-full"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from(
                                        { length: 24 },
                                        (_, index) => index + 1,
                                    ).map((hour) => (
                                        <SelectItem
                                            key={hour}
                                            value={String(hour)}
                                        >
                                            {hour === 24
                                                ? '24:00'
                                                : formatHour(hour)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.close_hour} />
                        </div>
                    </div>

                    <InputError message={errors.is_active} />

                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan fasilitas'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={dashboard()}>Batal</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </form>
    );
}
