import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useIsAuthenticated } from '@/stores/auth'
import { HOME_ROUTE } from '@/router/routes'

/*
 * Обратная защита RequireAuth: авторизованному пользователю нечего делать
 * на экранах входа и регистрации — отправляем его в приложение.
 */
export function GuestOnly({ children }: { children: ReactNode }) {
  const authenticated = useIsAuthenticated()

  if (authenticated) {
    return <Navigate to={HOME_ROUTE} replace />
  }

  return <>{children}</>
}
