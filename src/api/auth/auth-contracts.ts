import type { AuthUser } from '@/shared/stores/session-store'

/* Контракты Grasp.Api: на каждую операцию пара Request/Response рядом */

export interface AuthTokens {
    accessToken: string
    accessTokenExpiresAt: string
    expiresInSeconds: number
    refreshToken: string
    refreshTokenExpiresAt: string
}

export interface LoginRequest {
    email: string
    password: string
}

export type LoginResponse = AuthTokens

export interface RegisterRequest {
    email: string
    password: string
}

export interface RegisterResponse {
    userId: string
    emailConfirmationRequired: boolean
}

export interface RefreshRequest {
    refreshToken: string
}

export type RefreshResponse = AuthTokens

export interface LogoutRequest {
    refreshToken: string
}

export type LogoutResponse = Record<string, never>

export type MeRequest = Record<string, never>

export type MeResponse = AuthUser

export interface UserSession {
    id: string
    createdAt: string
    lastActiveAt: string
    expiresAt: string
    ipAddress: string | null
    userAgent: string | null
    isCurrent: boolean
}

export type SessionsRequest = Record<string, never>

export type SessionsResponse = UserSession[]

export interface RevokeSessionRequest {
    sessionId: string
}

export type RevokeSessionResponse = Record<string, never>

export type RevokeOthersRequest = Record<string, never>

export type RevokeOthersResponse = Record<string, never>
