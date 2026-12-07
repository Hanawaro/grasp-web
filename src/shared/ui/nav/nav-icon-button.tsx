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
    /** false — анимацию даёт внешняя обёртка (например, стеклянная кнопка) */
    animate?: boolean
    size?: 'sm' | 'md'
    className?: string
}

const SIZE = {
    md: 'h-[38px] w-[38px] bg-fill text-foreground/85 hover:bg-fill-secondary desk:w-auto desk:gap-1 desk:pl-2 desk:pr-3',
    sm: 'h-7 w-7 bg-fill-tertiary text-label-secondary hover:bg-fill',
} as const

/** Круглая кнопка навигации: «Назад», «Закрыть», переход по href */
export function NavIconButton({
    icon: Icon,
    label,
    href,
    onClick,
    leaving = false,
    animate = true,
    size = 'md',
    className,
}: NavIconButtonProps) {
    const classes = cn(
        'inline-flex select-none items-center justify-center rounded-full outline-none transition-[transform,background-color] ease-[var(--ease-apple)]',
        SIZE[size],
        leaving && 'pointer-events-none',
        animate && (leaving ? 'animate-back-out' : 'animate-back-in'),
        className,
    )

    const content = (
        <>
            <Icon
                className={
                    size === 'md'
                        ? '-translate-x-0.25 h-[22px] w-[22px] desk:h-[21px] desk:w-[21px]'
                        : 'h-3.5 w-3.5'
                }
                aria-hidden
            />
            {size === 'md' && (
                <span className="hidden text-[15px] font-medium leading-none desk:inline">
                    {label}
                </span>
            )}
        </>
    )

    if (href) {
        return (
            <Link
                to={href}
                onClick={onClick}
                onMouseDown={(event) => event.preventDefault()}
                aria-label={label}
                className={classes}
            >
                {content}
            </Link>
        )
    }

    return (
        <button
            type="button"
            onClick={onClick}
            onMouseDown={(event) => event.preventDefault()}
            aria-label={label}
            className={classes}
        >
            {content}
        </button>
    )
}
