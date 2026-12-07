import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { findApp } from '@/features/apps/models/app-sections'
import { ROUTES } from '@/app/router/routes'
import { AppTopBar } from './app-top-bar'
import { MobileTabBar } from './mobile-tab-bar'
import { SidebarNav } from './sidebar-nav'
import { sectionTitle } from './app-nav'

/*
 * Каркас: на iPad/десктопе — сайдбар и панель контента с навигационной
 * строкой; на iPhone — та же строка, контент и нижний tabbar.
 * Переключение раздела — мгновенная замена контента (как в UITabBarController):
 * анимируется только бегунок tabbar, поэтому нет мигания и рывков.
 * Прокрутка сбрасывается вверх, иначе переход с прокрученной страницы
 * на короткую выглядел как скачок.
 *
 * Шапка fixed, поэтому колонка контента получает отступ её высоты:
 * контент стартует под шапкой и при прокрутке уходит под неё.
 */
export function AppShell() {
    const { pathname } = useLocation()

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [pathname])

    /*
     * Вложенная страница приложения (/apps/:id): в шапке — название раздела,
     * на телефоне слева появляется круглая кнопка «назад» к сетке карточек.
     */
    const isAppSection = pathname.startsWith(`${ROUTES.apps}/`)
    const app = isAppSection ? findApp(pathname.split('/')[2]) : undefined

    return (
        <div className="desk:flex desk:min-h-dvh">
            <SidebarNav />
            <div className="flex min-h-dvh flex-1 flex-col pt-[var(--app-header-h)] desk:min-w-0">
                <AppTopBar
                    title={app?.label ?? sectionTitle(pathname)}
                    backTo={isAppSection ? ROUTES.apps : undefined}
                />
                <main className="flex-1 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] desk:pb-14">
                    <Outlet />
                </main>
                <MobileTabBar />
            </div>
        </div>
    )
}
