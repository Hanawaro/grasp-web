import { cn } from '@/shared/lib/utils'

interface AppMarkProps {
    letter?: string
    size?: 'sm' | 'lg'
    className?: string
}

const SIZE = {
    sm: 'h-8 w-8 rounded-[9px] text-[15px]',
    lg: 'h-[68px] w-[68px] rounded-[20px] text-[34px] shadow-[var(--g-shadow-md)]',
} as const

/** Знак приложения: «G» в шапке и на экранах авторизации */
export function AppMark({ letter = 'G', size = 'sm', className }: AppMarkProps) {
    return (
        <span
            className={cn(
                'flex items-center justify-center bg-primary font-semibold text-primary-foreground',
                SIZE[size],
                className,
            )}
        >
            {letter}
        </span>
    )
}
