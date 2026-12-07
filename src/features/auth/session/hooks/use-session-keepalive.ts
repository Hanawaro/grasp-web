import { useEffect } from 'react'
import { useAuthStore } from '@/shared/stores/session-store'
import { refreshSession } from '@/shared/domain/session/session-refresh'
import { revalidateSession } from '../models/restore-session'

/*
 * Держит сессию живой, пока приложение открыто:
 *  - обновляет access-токен за пару секунд до истечения, чтобы первый запрос
 *    после паузы не упирался в 401;
 *  - при возврате на вкладку после долгой паузы перепроверяет сессию —
 *    закрытую на другом устройстве сессию видно сразу, а не после клика.
 */

const REFRESH_AHEAD_MS = 10_000
const STALE_AFTER_MS = 60_000

export function useSessionKeepAlive(): void {
    const status = useAuthStore((s) => s.status)
    const accessTokenExpiresAt = useAuthStore((s) => s.tokens?.accessTokenExpiresAt ?? null)

    useEffect(() => {
        if (status !== 'authenticated' || !accessTokenExpiresAt) return

        const delay = Math.max(0, Date.parse(accessTokenExpiresAt) - Date.now() - REFRESH_AHEAD_MS)
        const timer = window.setTimeout(() => void refreshSession(), delay)

        return () => window.clearTimeout(timer)
    }, [status, accessTokenExpiresAt])

    useEffect(() => {
        let hiddenSince: number | null = null

        const wake = () => {
            if (useAuthStore.getState().status !== 'authenticated') return

            const away = hiddenSince === null ? 0 : Date.now() - hiddenSince
            hiddenSince = null

            if (away > STALE_AFTER_MS) {
                void revalidateSession()
                return
            }

            const expiresAt = useAuthStore.getState().tokens?.accessTokenExpiresAt
            if (expiresAt && Date.parse(expiresAt) - REFRESH_AHEAD_MS <= Date.now()) {
                void refreshSession()
            }
        }

        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                hiddenSince = Date.now()
                return
            }

            wake()
        }

        document.addEventListener('visibilitychange', onVisibilityChange)
        window.addEventListener('online', wake)

        return () => {
            document.removeEventListener('visibilitychange', onVisibilityChange)
            window.removeEventListener('online', wake)
        }
    }, [])
}
