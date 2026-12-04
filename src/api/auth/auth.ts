import { apiRequest, setSessionRefresher, ApiError } from '@/api/http'
import { configureSessionRefresh, refreshSession } from '@/shared/domain/session/session-refresh'
import type {
    LoginRequest,
    LoginResponse,
    LogoutRequest,
    LogoutResponse,
    MeRequest,
    MeResponse,
    RefreshRequest,
    RefreshResponse,
    RegisterRequest,
    RegisterResponse,
    RevokeOthersRequest,
    RevokeOthersResponse,
    RevokeSessionRequest,
    RevokeSessionResponse,
    SessionsRequest,
    SessionsResponse,
} from './auth-contracts'

const BASE = '/api/v1/auth'

export const authApi = {
    login: (request: LoginRequest) =>
        apiRequest<LoginResponse>(`${BASE}/login`, {
            method: 'POST',
            body: request,
            anonymous: true,
            skipRefresh: true,
        }),

    register: (request: RegisterRequest) =>
        apiRequest<RegisterResponse>(`${BASE}/register`, {
            method: 'POST',
            body: request,
            anonymous: true,
            skipRefresh: true,
        }),

    refresh: (request: RefreshRequest) =>
        apiRequest<RefreshResponse>(`${BASE}/refresh`, {
            method: 'POST',
            body: request,
            anonymous: true,
            skipRefresh: true,
        }),

    logout: (request: LogoutRequest) =>
        apiRequest<LogoutResponse>(`${BASE}/logout`, {
            method: 'POST',
            body: request,
            anonymous: true,
            skipRefresh: true,
        }),

    me: (_request: MeRequest = {}) => apiRequest<MeResponse>('/api/v1/users/me'),

    sessions: (_request: SessionsRequest = {}) => apiRequest<SessionsResponse>(`${BASE}/sessions`),

    revokeSession: ({ sessionId }: RevokeSessionRequest) =>
        apiRequest<RevokeSessionResponse>(`${BASE}/sessions/${sessionId}`, { method: 'DELETE' }),

    revokeOtherSessions: (_request: RevokeOthersRequest = {}) =>
        apiRequest<RevokeOthersResponse>(`${BASE}/sessions/revoke-others`, { method: 'POST' }),
}

const TERMINAL_REFRESH_CODES = new Set([
    'auth.invalid_refresh_token',
    'auth.refresh_token_expired',
    'auth.refresh_reuse_detected',
])

function isSessionRejection(error: unknown): boolean {
    if (!(error instanceof ApiError)) return false
    if (error.status === 403) return true
    if (error.status !== 401) return false
    return TERMINAL_REFRESH_CODES.has(error.code ?? '')
}

configureSessionRefresh({
    transport: (refreshToken) => authApi.refresh({ refreshToken }),
    isRejection: isSessionRejection,
})
setSessionRefresher(refreshSession)
