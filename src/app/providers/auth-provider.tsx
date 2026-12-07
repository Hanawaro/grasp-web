import { useEffect, type ReactNode } from 'react'
import { restoreSession } from '@/features/auth/session/models/restore-session.ts'
import { useSessionKeepAlive } from '@/features/auth/session/hooks/use-session-keepalive.ts'

/*
 * Восстанавливает сессию в фоне, не блокируя первый рендер.
 * Токены читаются синхронно из localStorage, поэтому роутер сразу знает,
 * гость перед нами или авторизованный пользователь; профиль догружается
 * запросом к /users/me и обновляет шапку без скелетонов и сдвигов.
 * Пока сессия не подтверждена сервером, приватные роуты показывают заглушку.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
    useSessionKeepAlive()

    useEffect(() => {
        void restoreSession()
    }, [])

    return <>{children}</>
}
