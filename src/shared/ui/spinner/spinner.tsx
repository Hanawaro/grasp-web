import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface SpinnerProps {
    className?: string
    label?: string
}

export function Spinner({ className, label = 'Загрузка' }: SpinnerProps) {
    return (
        <Loader2
            role="status"
            aria-label={label}
            className={cn('h-[22px] w-[22px] shrink-0 animate-spin text-primary', className)}
        />
    )
}
