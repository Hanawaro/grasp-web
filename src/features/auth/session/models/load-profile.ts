import { authApi } from '@/api/auth/auth.ts'
import { useAuthStore } from '@/shared/stores/session-store.ts'

export async function loadProfile(): Promise<void> {
    const profile = await authApi.me()
    useAuthStore.getState().setUser(profile)
}
