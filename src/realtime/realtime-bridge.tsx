import * as React from 'react'
import { startRealtime } from '@/realtime/sync'
import { useAuthStore } from '@/stores/auth'

/** Держит SignalR-соединение открытым, пока пользователь авторизован. */
export function RealtimeBridge() {
  const hasSession = useAuthStore((s) => s.tokens !== null)

  React.useEffect(() => {
    if (!hasSession) return
    return startRealtime()
  }, [hasSession])

  return null
}
