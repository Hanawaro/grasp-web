import { syncSessionFromStorage, useAuthStore } from '@/shared/stores/session-store'
import { purgeApiCache } from './session-cache'

export interface SessionTokens {
    accessToken: string
    accessTokenExpiresAt: string
    refreshToken: string
    refreshTokenExpiresAt: string
}

type RefreshTransport = (refreshToken: string) => Promise<SessionTokens>
type RejectionCheck = (error: unknown) => boolean

let transport: RefreshTransport | null = null
let isRejection: RejectionCheck = () => false

/** Транспорт refresh и правило отказа задаёт слой api: shared не знает про HTTP */
export function configureSessionRefresh(options: {
    transport: RefreshTransport
    isRejection: RejectionCheck
}): void {
    transport = options.transport
    isRejection = options.isRejection
}

function toTokens(session: SessionTokens): SessionTokens {
    return {
        accessToken: session.accessToken,
        accessTokenExpiresAt: session.accessTokenExpiresAt,
        refreshToken: session.refreshToken,
        refreshTokenExpiresAt: session.refreshTokenExpiresAt,
    }
}

const REFRESH_LOCK = 'grasp-refresh-session'
let refreshInFlight: Promise<boolean> | null = null

async function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
    const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
    if (locks?.request) return locks.request(REFRESH_LOCK, () => task())
    return task()
}

async function performRefresh(expectedRefreshToken: string): Promise<boolean> {
    syncSessionFromStorage()

    const current = useAuthStore.getState().tokens?.refreshToken
    if (!current || !transport) return false
    if (current !== expectedRefreshToken) return true

    try {
        const session = await transport(current)
        useAuthStore.getState().setSession(toTokens(session))
        return true
    } catch (error) {
        syncSessionFromStorage()
        const latest = useAuthStore.getState().tokens?.refreshToken
        if (latest && latest !== current) return true

        if (isRejection(error)) {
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
