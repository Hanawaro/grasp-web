import { syncSessionFromStorage, useAuthStore } from '@/stores/auth'
import { setSessionRefresher, ApiError } from '@/lib/http'
import { authApi } from './api'
import type { AuthSessionResponse } from './types'

/*
 * Жизненный цикл сессии: вход, восстановление после перезагрузки,
 * обновление access-токена и выход. Здесь сосредоточена вся логика
 * «когда менять токены», страницы только вызывают signIn/signOut.
 *
 * Офлайн — не повод выходить: сессию чистим только когда сервер её
 * отверг (401/403). Сетевые ошибки, таймауты и 5xx оставляют
 * пользователя внутри приложения с кэшированными данными.
 */

function toTokens(session: AuthSessionResponse) {
  return {
    accessToken: session.accessToken,
    accessTokenExpiresAt: session.accessTokenExpiresAt,
    refreshToken: session.refreshToken,
    refreshTokenExpiresAt: session.refreshTokenExpiresAt,
  }
}

/** Коды, после которых сессию действительно нельзя восстановить */
const TERMINAL_REFRESH_CODES = new Set([
  'auth.invalid_refresh_token',
  'auth.refresh_token_expired',
  'auth.refresh_reuse_detected',
])

/**
 * Сервер явно отверг сессию — только тогда её можно выкидывать.
 * 401 без кода (например, от прокси) сессию не убивает: иначе любой
 * случайный сбой выкидывал бы пользователя из аккаунта.
 */
function isRejection(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false
  if (error.status === 403) return true
  if (error.status !== 401) return false
  return TERMINAL_REFRESH_CODES.has(error.code ?? '')
}

/**
 * Убирает закэшированные ответы API: после смены пользователя на общем
 * устройстве чужие данные не должны открываться офлайн.
 */
function purgeApiCache(): void {
  if (typeof navigator === 'undefined') return
  navigator.serviceWorker?.controller?.postMessage({ type: 'clear-api-cache' })
}

/** Один refresh на все параллельные 401: остальные ждут тот же промис. */
let refreshInFlight: Promise<boolean> | null = null

/*
 * Обновление токенов сериализуется между вкладками: refresh-токен
 * одноразовый, и если две вкладки пришлют один и тот же, сервер посчитает
 * это повторным использованием и отзовёт все сессии пользователя.
 */
const REFRESH_LOCK = 'grasp-refresh-session'

async function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
  if (locks?.request) return locks.request(REFRESH_LOCK, () => task())
  return task()
}

/** Обновляет сессию, если её ещё не обновила другая вкладка. */
async function performRefresh(expectedRefreshToken: string): Promise<boolean> {
  syncSessionFromStorage()

  const current = useAuthStore.getState().tokens?.refreshToken
  if (!current) return false
  /* Пока ждали блокировку, соседняя вкладка уже получила новую пару */
  if (current !== expectedRefreshToken) return true

  try {
    const session = await authApi.refresh(current)
    useAuthStore.getState().setSession(toTokens(session))
    return true
  } catch (error) {
    /* Запрос мог упасть уже после того, как другая вкладка всё обновила */
    syncSessionFromStorage()
    const latest = useAuthStore.getState().tokens?.refreshToken
    if (latest && latest !== current) return true

    /* Токен отозван/истёк — сессию не восстановить. Без сети или при
     * сбое сервера сессию сохраняем. */
    if (isRejection(error)) {
      if (import.meta.env.DEV && error instanceof ApiError) {
        console.warn('[auth] сессия закрыта сервером:', error.code ?? error.status)
      }
      useAuthStore.getState().clear()
      purgeApiCache()
    }
    return false
  }
}

export function refreshSession(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight

  const refreshToken = useAuthStore.getState().tokens?.refreshToken
  if (!refreshToken) return Promise.resolve(false)

  refreshInFlight = withRefreshLock(() => performRefresh(refreshToken))
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null
    })

  return refreshInFlight
}

// HTTP-слой обновляет сессию сам, когда получает 401
setSessionRefresher(refreshSession)

/** Подтягивает профиль по актуальному access-токену. */
async function loadProfile(): Promise<void> {
  const profile = await authApi.me()
  useAuthStore.getState().setUser(profile)
}

/** Восстановление сессии после перезагрузки страницы. */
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
      /* Профиль не получен (нет сети, 5xx, таймаут) — работаем на данных
       * из localStorage и не разлогиниваем. Если сервер явно отверг
       * access-токен, http уже попробовал обновить его сам. */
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

/** Вход по email и паролю: токены + профиль. Ошибки пробрасываются как ApiError. */
export async function signIn(email: string, password: string): Promise<void> {
  const session = await authApi.login({ email, password })
  useAuthStore.getState().setSession(toTokens(session))
  await loadProfile()
}

/** Выход: отзывает refresh-токен на сервере и чистит локальную сессию. */
export async function signOut(): Promise<void> {
  const refreshToken = useAuthStore.getState().tokens?.refreshToken
  try {
    if (refreshToken) await authApi.logout(refreshToken)
  } catch {
    /* Сеть недоступна — локальную сессию всё равно убираем */
  } finally {
    useAuthStore.getState().clear()
    purgeApiCache()
  }
}
