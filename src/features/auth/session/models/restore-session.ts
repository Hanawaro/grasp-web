import { ApiError } from '@/api/http'
import { useAuthStore } from '@/shared/stores/session-store.ts'
import { refreshSession } from '@/shared/domain/session/session-refresh.ts'
import { loadProfile } from './load-profile.ts'

/**
 * Проверка сессии: подтверждаем токены у сервера до того, как роутер отрисует
 * приватную страницу. До завершения проверки статус сессии остаётся 'unknown',
 * и RequireAuth показывает заглушку.
 */
let restoreInFlight: Promise<void> | null = null

/* Обновляем access-токен заранее, чтобы не ловить 401 первым же запросом */
const REFRESH_AHEAD_MS = 10_000

function timeOf(value: string | undefined): number {
    const time = value ? Date.parse(value) : Number.NaN
    return Number.isNaN(time) ? 0 : time
}

export async function revalidateSession(): Promise<void> {
    const store = useAuthStore.getState()
    const tokens = store.tokens

    if (!tokens) {
        store.setStatus('anonymous')
        return
    }

    /* Refresh истёк — сервер откажет гарантированно, лишний запрос не нужен */
    if (timeOf(tokens.refreshTokenExpiresAt) <= Date.now()) {
        store.clear()
        return
    }

    if (timeOf(tokens.accessTokenExpiresAt) - REFRESH_AHEAD_MS <= Date.now()) {
        await refreshSession()
        /* refresh отвергнут и очистил сессию — дальше проверять нечего */
        if (!useAuthStore.getState().tokens) return
    }

    try {
        await loadProfile()
        useAuthStore.getState().setStatus('authenticated')
    } catch (error) {
        /*
         * 403 — учётку заблокировали: сессию надо бросить, иначе приложение
         * будет сыпать отказами. Сеть, таймаут и 5xx — работаем на сохранённых
         * токенах (offline-режим PWA); если refresh уже очистил сессию, tokens
         * станут null и статус останется 'anonymous'.
         */
        if (error instanceof ApiError && error.status === 403) {
            useAuthStore.getState().clear()
            return
        }

        if (!useAuthStore.getState().tokens) return
        useAuthStore.getState().setStatus('authenticated')
    }
}

export function restoreSession(): Promise<void> {
    restoreInFlight ??= revalidateSession().catch(() => {
        /* Непредвиденный сбой проверки не должен держать пользователя навсегда на заглушке */
        const store = useAuthStore.getState()
        store.setStatus(store.tokens ? 'authenticated' : 'anonymous')
    })

    return restoreInFlight
}
