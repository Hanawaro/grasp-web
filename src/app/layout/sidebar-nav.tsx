import { NavLink, useLocation } from 'react-router-dom'
import { AppMark } from '@/shared/ui/app-mark/app-mark'
import { cn } from '@/shared/lib/utils'
import { appConfig } from '@/shared/config/env'
import { HOME_ROUTE } from '@/app/router/routes'
import { NAV_ITEMS } from './app-nav'

/*
 * Боковая панель в духе NavigationSplitView на iPad: список разделов,
 * выбранная строка залита акцентом (синим) — как selection в iPadOS,
 * иконка при переключении «подпрыгивает», как в tabbar на iPhone.
 * Скрыта на iPhone, где навигация живёт в tabbar.
 */
export function SidebarNav() {
    const { pathname } = useLocation()

    return (
        <aside
            className="hidden desk:sticky desk:top-0 desk:flex desk:h-dvh desk:w-[264px] desk:shrink-0 desk:flex-col desk:border-r desk:border-separator/60 desk:px-3 desk:pb-4 desk:pt-[calc(env(safe-area-inset-top)+1rem)]"
            aria-label="Разделы"
        >
            <NavLink to={HOME_ROUTE} className="mb-5 flex items-center gap-2.5 px-2">
                <AppMark />
                <span className="text-[17px] font-semibold tracking-[-0.01em]">
                    {appConfig.appName}
                </span>
            </NavLink>

            <nav className="flex flex-col gap-0.5" aria-label="Основная навигация">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                    /* Вложенные страницы (/apps/goals) оставляют раздел выбранным */
                    const isCurrent = pathname === to || pathname.startsWith(`${to}/`)
                    return (
                        <NavLink
                            key={to}
                            to={to}
                            className={cn(
                                'flex items-center gap-2.5 rounded-[10px] px-2.5 py-[7px] text-[15px] font-medium',
                                'transition-[background-color,color,transform] duration-200 ease-[var(--ease-apple)] active:scale-[0.985]',
                                isCurrent
                                    ? 'bg-primary/12 text-primary'
                                    : 'text-foreground/85 hover:bg-fill-quaternary active:bg-fill-quaternary',
                            )}
                        >
                            <Icon
                                className={cn(
                                    'h-[18px] w-[18px] shrink-0',
                                    isCurrent && 'animate-tab-pop',
                                )}
                                strokeWidth={2}
                                aria-hidden
                            />
                            <span className="truncate">{label}</span>
                        </NavLink>
                    )
                })}
            </nav>
        </aside>
    )
}
