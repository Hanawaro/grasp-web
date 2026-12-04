import { create } from 'zustand'

/*
 * Клиентская сессия: пара токенов + профиль текущего пользователя.
 * Backend отдаёт токены в теле ответа (не в cookie), поэтому храним их
 * в localStorage — сессия переживает перезагрузку и вкладки синхронизируются.
 * Профиль тоже кэшируем: шапка показывает email сразу после загрузки,
 * а свежие данные подтягивает restoreSession в фоне.
 * Доступ к API — только через lib/http.ts, он берёт access-токен отсюда.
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

interface PersistedSession {
    tokens: AuthTokens
    user?: AuthUser
}

interface AuthState {
    tokens: AuthTokens | null
    user: AuthUser | null
    /** Устанавливает токены (после входа или refresh); профиль сохраняется */
    setSession: (tokens: AuthTokens) => void
    setUser: (user: AuthUser | null) => void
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
    setSession: (tokens) => {
        writeStored({ tokens, user: get().user ?? undefined })
        set({ tokens })
    },
    setUser: (user) => {
        const tokens = get().tokens
        if (tokens) writeStored({ tokens, user: user ?? undefined })
        set({ user })
    },
    clear: () => {
        writeStored(null)
        set({ tokens: null, user: null })
    },
}))

/**
 * Подхватывает сессию, которую обновила другая вкладка.
 * Без этого вкладка остаётся со старым refresh-токеном и при следующем
 * обновлении присылает уже отозванный — сервер считает это компрометацией
 * и разлогинивает пользователя во всех сессиях.
 */
export function syncSessionFromStorage(): void {
    if (typeof window === 'undefined') return

    const stored = readStored()
    const current = useAuthStore.getState()

    if (!stored) {
        if (current.tokens) useAuthStore.setState({ tokens: null, user: null })
        return
    }

    if (
        stored.tokens.accessToken !== current.tokens?.accessToken ||
        stored.tokens.refreshToken !== current.tokens?.refreshToken
    ) {
        useAuthStore.setState({ tokens: stored.tokens, user: stored.user ?? current.user })
    }
}

if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY) syncSessionFromStorage()
    })
}

/** Есть активная сессия (токены). Профиль может догружаться. */
export function useIsAuthenticated(): boolean {
    return useAuthStore((s) => s.tokens !== null)
}
