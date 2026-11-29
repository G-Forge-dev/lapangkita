import { cn } from '@/lib/utils';

export default function BrandMark({ className }: { className?: string }) {
    return (
        <span
            className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-[5px] bg-court text-paper',
                className,
            )}
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
            >
                <rect x="3" y="3" width="18" height="18" rx="1.5" />
                <path d="M12 3v18" />
                <circle cx="12" cy="12" r="4" />
            </svg>
        </span>
    );
}
