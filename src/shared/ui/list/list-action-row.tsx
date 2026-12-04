import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface ListActionRowProps {
    icon: LucideIcon
    label: string
    pendingLabel?: string
    pending?: boolean
    tone?: 'danger' | 'neutral'
    onClick: () => void
}

export function ListActionRow({
    icon: Icon,
    label,
    pendingLabel,
    pending = false,
    tone = 'danger',
    onClick,
}: ListActionRowProps) {
    return (
        <button
            type="button"
            disabled={pending}
            onClick={onClick}
            className={cn(
                'flex w-full items-center gap-2 px-4 py-3 text-left text-body transition-colors',
                'hover:bg-fill-secondary active:bg-fill disabled:opacity-50',
                tone === 'danger' ? 'text-system-red' : 'text-foreground',
            )}
        >
            <Icon className="h-[18px] w-[18px]" aria-hidden />
            {pending && pendingLabel ? pendingLabel : label}
        </button>
    )
}
