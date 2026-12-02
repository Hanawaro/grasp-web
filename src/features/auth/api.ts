import { apiRequest } from '@/lib/http'
import type {
  AuthSessionResponse,
  LoginPayload,
  RegisterResponse,
  UserProfile,
  UserSession,
} from './types'

/*
 * Auth API. Один модуль на все используемые эндпоинты из Grasp.Api/Controllers/Auth,
 * чтобы страницы не собирали URL и тела запросов самостоятельно.
 * Публичные методы помечены anonymous/skipRefresh: на них бессмысленно
 * обновлять сессию по 401 (иначе получим цикл refresh → refresh).
 */

const BASE = '/api/v1/auth'

export const authApi = {
  login: (payload: LoginPayload) =>
    apiRequest<AuthSessionResponse>(`${BASE}/login`, {
      method: 'POST',
      body: payload,
      anonymous: true,
      skipRefresh: true,
    }),

  register: (payload: LoginPayload) =>
    apiRequest<RegisterResponse>(`${BASE}/register`, {
      method: 'POST',
      body: payload,
      anonymous: true,
      skipRefresh: true,
    }),

  refresh: (refreshToken: string) =>
    apiRequest<AuthSessionResponse>(`${BASE}/refresh`, {
      method: 'POST',
      body: { refreshToken },
      anonymous: true,
      skipRefresh: true,
    }),

  logout: (refreshToken: string) =>
    apiRequest<void>(`${BASE}/logout`, {
      method: 'POST',
      body: { refreshToken },
      anonymous: true,
      skipRefresh: true,
    }),

  me: () => apiRequest<UserProfile>('/api/v1/users/me'),

  sessions: () => apiRequest<UserSession[]>(`${BASE}/sessions`),

  revokeSession: (sessionId: string) =>
    apiRequest<void>(`${BASE}/sessions/${sessionId}`, { method: 'DELETE' }),

  revokeOtherSessions: () =>
    apiRequest<void>(`${BASE}/sessions/revoke-others`, { method: 'POST' }),
}
