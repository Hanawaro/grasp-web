import { authApi } from '@/api/auth/auth.ts'
import { useAuthStore } from '@/shared/stores/session-store.ts'
import { purgeApiCache } from '@/shared/domain/session/session-cache.ts'

/** Выход: отзыв refresh-токена и очистка локальной сессии */
export async function signOut(): Promise<void> {
    const refreshToken = useAuthStore.getState().tokens?.refreshToken
    try {
        if (refreshToken) await authApi.logout({ refreshToken })
    } catch {
        /* Сеть недоступна — локальную сессию всё равно убираем */
    } finally {
        useAuthStore.getState().clear()
        purgeApiCache()
    }
}
