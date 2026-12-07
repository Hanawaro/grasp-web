import { create } from 'zustand'

/*
 * Клиентская сессия: пара токенов + профиль текущего пользователя.
 * Backend отдаёт токены в теле ответа (не в cookie), поэтому храним их
 * в localStorage — сессия переживает перезагрузку и вкладки синхронизируются.
 * Профиль тоже кэшируем: шапка показывает email сразу после загрузки,
 * а свежие данные подтягивает restoreSession в фоне.
 *
 * Доступ к API — только через lib/http.ts, он берёт access-токен отсюда.
 *
 * status нужен роутеру: наличие токена в localStorage ещё не значит, что сессия
 * жива — сервер мог её закрыть. Пока статус 'unknown', приватные страницы не
 * рендерятся, иначе пользователь видит приложение и вылетает через секунду.
 */

const STORAGE_KEY = 'grasp-auth'

export interface AuthTokens {
    accessToken: string
    accessTokenExpiresAt: string
    refreshToken: string
    refreshTokenExpiresAt: string
}

export interface AuthUser {
    id: string
    email: string
    status: string
    emailConfirmed: boolean
    createdAt: string
    lastLoginAt: string | null
    roles: string[]
}

export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous'

interface PersistedSession {
    tokens: AuthTokens
    user?: AuthUser
}

interface AuthState {
    tokens: AuthTokens | null
    user: AuthUser | null
    /** 'unknown' — токены есть, но сервер их ещё не подтвердил */
    status: SessionStatus
    /** Устанавливает токены (после входа или refresh); профиль сохраняется */
    setSession: (tokens: AuthTokens) => void
    setUser: (user: AuthUser | null) => void
    setStatus: (status: SessionStatus) => void
    /** Полный выход: чистит и память, и localStorage */
    clear: () => void
}

function readStored(): PersistedSession | null {
    if (typeof window === 'undefined') return null
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as Partial<PersistedSession>
        const tokens = parsed.tokens
        if (!tokens?.accessToken || !tokens.refreshToken) return null
        return { tokens, user: parsed.user }
    } catch {
        return null
    }
}

function writeStored(session: PersistedSession | null): void {
    if (typeof window === 'undefined') return
    try {
        if (session) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
        } else {
            window.localStorage.removeItem(STORAGE_KEY)
        }
    } catch {
        /* приватный режим — сессия проживёт только до перезагрузки */
    }
}

const storedSession = readStored()

export const useAuthStore = create<AuthState>((set, get) => ({
    tokens: storedSession?.tokens ?? null,
    user: storedSession?.user ?? null,
    status: storedSession?.tokens ? 'unknown' : 'anonymous',
    setSession: (tokens) => {
        writeStored({ tokens, user: get().user ?? undefined })
        set({ tokens, status: 'authenticated' })
    },
    setUser: (user) => {
        const tokens = get().tokens
        if (tokens) writeStored({ tokens, user: user ?? undefined })
        set({ user })
    },
    setStatus: (status) => set({ status }),
    clear: () => {
        writeStored(null)
        set({ tokens: null, user: null, status: 'anonymous' })
    },
}))

/**
 * Подхватывает сессию, которую обновила другая вкладка.
 * Без этого вкладка остаётся со старым refresh-токеном и при следующем
 * обновлении присылает уже отозванный — сервер считает это компрометацией
 * и разлогинивает пользователя.
 */
export function syncSessionFromStorage(): void {
    if (typeof window === 'undefined') return

    const stored = readStored()
    const current = useAuthStore.getState()

    if (!stored) {
        if (current.tokens) useAuthStore.setState({ tokens: null, user: null, status: 'anonymous' })
        return
    }

    if (
        stored.tokens.accessToken !== current.tokens?.accessToken ||
        stored.tokens.refreshToken !== current.tokens?.refreshToken
    ) {
        /* Токены записала вкладка, которая их уже проверила */
        useAuthStore.setState({
            tokens: stored.tokens,
            user: stored.user ?? current.user,
            status: 'authenticated',
        })
    }
}

if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY) syncSessionFromStorage()
    })
}

/** Статус сессии для роутеров: 'unknown' — показать заглушку, а не приватные страницы. */
export function useSessionStatus(): SessionStatus {
    return useAuthStore((s) => s.status)
}
