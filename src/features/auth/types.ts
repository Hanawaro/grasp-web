import type { AuthUser } from '@/stores/auth'

/* Контракты Grasp.Api (camelCase, JSON), сверено с
 * Grasp.Api/Contracts/AuthRequests.cs и DTO модулей Application. */

export interface AuthSessionResponse {
  accessToken: string
  accessTokenExpiresAt: string
  expiresInSeconds: number
  refreshToken: string
  refreshTokenExpiresAt: string
}

export interface RegisterResponse {
  userId: string
  emailConfirmationRequired: boolean
}

export type UserProfile = AuthUser

/** Открытая сессия пользователя (одно устройство/браузер). */
export interface UserSession {
  id: string
  createdAt: string
  lastActiveAt: string
  expiresAt: string
  ipAddress: string | null
  userAgent: string | null
  isCurrent: boolean
}

export interface LoginPayload {
  email: string
  password: string
}
