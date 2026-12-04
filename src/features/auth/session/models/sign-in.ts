import { authApi } from '@/api/auth/auth.ts'
import { useAuthStore } from '@/shared/stores/session-store.ts'
import { loadProfile } from './load-profile.ts'

/** Вход по email и паролю: токены и профиль */
export async function signIn(email: string, password: string): Promise<void> {
    const session = await authApi.login({ email, password })
    useAuthStore.getState().setSession({
        accessToken: session.accessToken,
        accessTokenExpiresAt: session.accessTokenExpiresAt,
        refreshToken: session.refreshToken,
        refreshTokenExpiresAt: session.refreshTokenExpiresAt,
    })
    await loadProfile()
}
