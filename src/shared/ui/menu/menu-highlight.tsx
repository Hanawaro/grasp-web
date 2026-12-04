import { cn } from '@/shared/lib/utils'

interface MenuHighlightProps {
    visible: boolean
    instant: boolean
    x: number
    y: number
    width: number
    height: number
}

/** Подвижная плашка под пунктом меню; размеры не анимируются при первом появлении */
export function MenuHighlight({ visible, instant, x, y, width, height }: MenuHighlightProps) {
    return (
        <span
            aria-hidden
            className={cn(
                'pointer-events-none absolute left-0 top-0 rounded-[22px] bg-fill',
                visible && !instant
                    ? 'transition-[transform,opacity] duration-200 ease-[var(--ease-apple)]'
                    : 'transition-opacity duration-150',
                visible ? 'opacity-100' : 'opacity-0',
            )}
            style={{ transform: `translate(${x}px, ${y}px)`, width, height }}
        />
    )
}
