import type { PointerEventHandler } from 'react'
import { MenuHighlight } from '@/shared/ui/menu/menu-highlight'
import { MenuItem } from '@/shared/ui/menu/menu-item'
import { MenuSurface } from '@/shared/ui/menu/menu-surface'
import { THEME_OPTIONS } from '../models/theme-options'
import type { ThemePreference } from '../theme-store'
import type { ThemeAnchor, ThemeRunner } from '../hooks/use-theme-menu'

interface ThemeMenuProps {
    anchor: ThemeAnchor
    closing: boolean
    runner: ThemeRunner | null
    active: boolean
    instant: boolean
    preference: ThemePreference
    attachMenu: (node: HTMLDivElement | null) => void
    handlers: {
        onPointerDown: PointerEventHandler<HTMLDivElement>
        onPointerMove: PointerEventHandler<HTMLDivElement>
        onPointerUp: PointerEventHandler<HTMLDivElement>
        onPointerCancel: PointerEventHandler<HTMLDivElement>
        onPointerLeave: PointerEventHandler<HTMLDivElement>
    }
    onSelect: (index: number) => void
}

export function ThemeMenu({
    anchor,
    closing,
    runner,
    active,
    instant,
    preference,
    attachMenu,
    handlers,
    onSelect,
}: ThemeMenuProps) {
    return (
        <MenuSurface open anchor={anchor} closing={closing} menuRef={attachMenu} {...handlers}>
            <MenuHighlight
                visible={active}
                instant={instant}
                x={runner?.x ?? 0}
                y={runner?.y ?? 0}
                width={runner?.width ?? 0}
                height={runner?.height ?? 0}
            />

            {THEME_OPTIONS.map((option, index) => (
                <MenuItem
                    key={option.value}
                    index={index}
                    label={option.label}
                    checked={option.value === preference}
                    onSelect={() => onSelect(index)}
                />
            ))}
        </MenuSurface>
    )
}
