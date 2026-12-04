import { useAuthStore } from '@/shared/stores/session-store.ts'
import { refreshSession } from '@/shared/domain/session/session-refresh.ts'
import { loadProfile } from './load-profile.ts'

/** Восстановление сессии после перезагрузки: профиль, при отказе — refresh */
let restoreInFlight: Promise<void> | null = null

export function restoreSession(): Promise<void> {
    restoreInFlight ??= (async () => {
        const store = useAuthStore.getState()
        if (!store.tokens) {
            store.setUser(null)
            return
        }

        try {
            await loadProfile()
            return
        } catch {
            /* Нет сети, 5xx или таймаут — работаем на данных из localStorage */
        }

        const refreshed = await refreshSession()
        if (!refreshed) return

        try {
            await loadProfile()
        } catch {
            /* Профиль обновим позже — сессия остаётся рабочей */
        }
    })()

    return restoreInFlight
}
