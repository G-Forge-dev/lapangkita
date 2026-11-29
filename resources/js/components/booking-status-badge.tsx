import { Badge } from '@/components/ui/badge';
import { statusMeta } from '@/lib/booking';
import type { BookingStatus } from '@/types';

export default function BookingStatusBadge({
    status,
}: {
    status: BookingStatus;
}) {
    const meta = statusMeta[status];

    return (
        <Badge
            variant="outline"
            className={`${meta.className} text-[10px] font-bold tracking-[0.08em] uppercase`}
        >
            {meta.label}
        </Badge>
    );
}
