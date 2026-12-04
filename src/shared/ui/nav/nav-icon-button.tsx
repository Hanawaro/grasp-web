import type { MouseEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/shared/lib/utils'

interface NavIconButtonProps {
    icon: LucideIcon
    label: string
    href?: string
    onClick?: (event: MouseEvent<HTMLElement>) => void
    leaving?: boolean
    size?: 'sm' | 'md'
    className?: string
}

const SIZE = {
    md: 'h-[38px] w-[38px] bg-fill text-foreground/85 hover:bg-fill-secondary active:scale-95 md:w-auto md:gap-1 md:pl-2 md:pr-3',
    sm: 'h-7 w-7 bg-fill-tertiary text-label-secondary hover:bg-fill',
} as const

/** Круглая кнопка навигации: «Назад», «Закрыть», переход по href */
export function NavIconButton({
    icon: Icon,
    label,
    href,
    onClick,
    leaving = false,
    size = 'md',
    className,
}: NavIconButtonProps) {
    const classes = cn(
        'inline-flex items-center justify-center rounded-full transition-[transform,background-color] duration-150 ease-[var(--ease-apple)]',
        SIZE[size],
        leaving ? 'pointer-events-none animate-back-out' : 'animate-back-in',
        className,
    )

    const content = (
        <>
            <Icon
                className={
                    size === 'md' ? 'h-[22px] w-[22px] md:h-[21px] md:w-[21px]' : 'h-3.5 w-3.5'
                }
                aria-hidden
            />
            {size === 'md' && (
                <span className="hidden text-[15px] font-medium leading-none md:inline">
                    {label}
                </span>
            )}
        </>
    )

    if (href) {
        return (
            <Link to={href} onClick={onClick} aria-label={label} className={classes}>
                {content}
            </Link>
        )
    }

    return (
        <button type="button" onClick={onClick} aria-label={label} className={classes}>
            {content}
        </button>
    )
}
