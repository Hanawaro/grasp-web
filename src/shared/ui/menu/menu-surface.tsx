import { type PointerEventHandler, type ReactNode, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/lib/utils'
import { GlassSurface } from '../glass-surface/glass-surface'

interface MenuSurfaceProps {
    open: boolean
    anchor: { top: number; right: number }
    closing?: boolean
    className?: string
    menuRef?: Ref<HTMLDivElement>
    children: ReactNode
    onPointerDown?: PointerEventHandler<HTMLDivElement>
    onPointerMove?: PointerEventHandler<HTMLDivElement>
    onPointerUp?: PointerEventHandler<HTMLDivElement>
    onPointerCancel?: PointerEventHandler<HTMLDivElement>
    onPointerLeave?: PointerEventHandler<HTMLDivElement>
}

/** Плавающая панель меню: портал, позиция от кнопки и анимация входа/выхода */
export function MenuSurface({
    open,
    anchor,
    closing,
    className,
    menuRef,
    children,
    ...handlers
}: MenuSurfaceProps) {
    if (!open) return null

    return createPortal(
        <GlassSurface
            ref={menuRef}
            role="menu"
            style={{ top: anchor.top, right: anchor.right }}
            className={cn(
                'fixed z-50 w-[208px] origin-top-right touch-none select-none rounded-[28px] p-1.5',
                closing ? 'pointer-events-none animate-menu-out' : 'animate-menu-in',
                className,
            )}
            {...handlers}
        >
            {children}
        </GlassSurface>,
        document.body,
    )
}
