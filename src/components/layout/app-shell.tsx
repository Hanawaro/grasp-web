import { Outlet } from 'react-router-dom'
import { AppHeader, AppFooter } from './app-header'

/** Каркас приложения: шапка/подвал + контент по <Outlet/> роутера. */
export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  )
}
