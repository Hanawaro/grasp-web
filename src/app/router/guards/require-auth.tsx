import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSessionStatus } from '@/shared/stores/session-store'
import { AppSplash } from '@/shared/ui/app-splash/app-splash'
import { ROUTES } from '@/app/router/routes'

/*
 * Защита приватных роутов: гость уходит на /login, а исходный адрес
 * передаётся в state.from, чтобы после входа вернуть пользователя туда,
 * куда он шёл. Пока сессия не подтверждена сервером, приложение не рисуем.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
    const status = useSessionStatus()
    const location = useLocation()

    if (status === 'unknown') {
        return <AppSplash />
    }

    if (status === 'anonymous') {
        return (
            <Navigate
                to={ROUTES.login}
                replace
                state={{ from: `${location.pathname}${location.search}` }}
            />
        )
    }

    return <>{children}</>
}
