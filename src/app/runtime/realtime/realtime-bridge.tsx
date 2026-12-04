import { useEffect } from 'react'
import { startRealtime } from '@/app/runtime/realtime/sync'
import { useAuthStore } from '@/shared/stores/session-store'

/** Держит SignalR-соединение открытым, пока пользователь авторизован. */
export function RealtimeBridge() {
    const hasSession = useAuthStore((s) => s.tokens !== null)

    useEffect(() => {
        if (!hasSession) return
        return startRealtime()
    }, [hasSession])

    return null
}
