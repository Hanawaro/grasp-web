import * as React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppTopBar } from './app-top-bar'
import { MobileTabBar } from './mobile-tab-bar'
import { OfflineBanner } from './offline-banner'
import { SidebarNav } from './sidebar-nav'
import { sectionTitle } from './app-nav'

/*
 * Каркас: на iPad/десктопе — сайдбар и панель контента с навигационной
 * строкой; на iPhone — та же строка, контент и нижний tabbar.
 * Переключение раздела — мгновенная замена контента (как в UITabBarController):
 * анимируется только бегунок tabbar, поэтому нет мигания и рывков.
 * Прокрутка сбрасывается вверх, иначе переход с прокрученной страницы
 * на короткую выглядел как скачок.
 */
export function AppShell() {
  const { pathname } = useLocation()

  React.useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="md:flex md:min-h-dvh">
      <SidebarNav />
      <div className="flex min-h-dvh flex-1 flex-col md:min-w-0">
        <AppTopBar title={sectionTitle(pathname)} />
        <OfflineBanner />
        <main className="flex-1 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-14">
          <Outlet />
        </main>
        <MobileTabBar />
      </div>
    </div>
  )
}
