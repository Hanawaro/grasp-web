import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useIsAuthenticated } from '@/shared/stores/session-store'
import { ROUTES } from '@/app/router/routes'

/*
 * Защита приватных роутов: гость уходит на /login, а исходный адрес
 * передаётся в state.from, чтобы после входа вернуть пользователя туда,
 * куда он шёл.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
    const authenticated = useIsAuthenticated()
    const location = useLocation()

    if (!authenticated) {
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
