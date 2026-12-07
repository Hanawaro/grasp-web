import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useSessionStatus } from '@/shared/stores/session-store'
import { AppSplash } from '@/shared/ui/app-splash/app-splash'
import { HOME_ROUTE } from '@/app/router/routes'

/*
 * Обратная защита RequireAuth: авторизованному пользователю нечего делать
 * на экранах входа и регистрации — отправляем его в приложение. Пока сессия
 * проверяется, форму не показываем: иначе после перезагрузки на /login
 * пользователь с живой сессией успевает увидеть экран входа.
 */
export function GuestOnly({ children }: { children: ReactNode }) {
    const status = useSessionStatus()

    if (status === 'unknown') {
        return <AppSplash />
    }

    if (status === 'authenticated') {
        return <Navigate to={HOME_ROUTE} replace />
    }

    return <>{children}</>
}
