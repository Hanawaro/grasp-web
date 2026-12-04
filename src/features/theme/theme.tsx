/* eslint-disable react-hooks/refs -- состояние меню темы приходит из use-theme-menu */
import { cn } from '@/shared/lib/utils'
import { useThemeMenu } from './hooks/use-theme-menu'
import { ThemeMenu } from './components/theme-menu'

export function ThemeSection() {
    const menu = useThemeMenu()

    return (
        <div ref={menu.attachRoot} className="relative shrink-0">
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={menu.open}
                {...menu.triggerHandlers}
                className={cn(
                    'inline-flex touch-none select-none items-center rounded-[16px] bg-fill px-3.5 py-1.5',
                    'text-[15px] font-medium text-foreground [-webkit-touch-callout:none]',
                    'transition-colors duration-200',
                    menu.buttonStateClass,
                )}
            >
                {menu.current.label}
            </button>

            {menu.open && menu.anchor && (
                <ThemeMenu
                    anchor={menu.anchor}
                    closing={menu.closing}
                    runner={menu.runner}
                    active={menu.active}
                    instant={menu.instant}
                    preference={menu.preference}
                    attachMenu={menu.attachMenu}
                    handlers={menu.menuHandlers}
                    onSelect={menu.select}
                />
            )}
        </div>
    )
}
