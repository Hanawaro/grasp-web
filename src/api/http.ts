import { appConfig } from '@/shared/config/env'
import { useAuthStore } from '@/shared/stores/session-store'
import { useNetworkStore } from '@/app/runtime/network-store'

/*
 * HTTP-слой поверх fetch. Backend отвечает ошибками в формате RFC 7807
 * (application/problem+json) с полем code — превращаем их в ApiError,
 * чтобы страницы работали с одним типом ошибки и не разбирали JSON сами.
 *
 * Обновление access-токена централизовано здесь: при 401 запрос один раз
 * повторяется после refresh. Сама функция refresh регистрируется извне
 * (features/auth/session.ts), поэтому модуль не зависит от auth-фичи.
 *
 * Здесь же обновляется статус связи: любой живой ответ сервера — «онлайн»,
 * сетевой сбой или таймаут — «офлайн». Ответ, отданный Service Worker из
 * кэша, помечен заголовком x-grasp-cache и связь не подтверждает.
 */

export interface ProblemDetailsBody {
    type?: string
    title?: string
    status?: number
    detail?: string
    code?: string
    traceId?: string
    errors?: Record<string, string[]>
}

/** Ошибка запроса с кодом из problem+json и ошибками валидации по полям. */
export class ApiError extends Error {
    readonly status: number
    readonly code?: string
    readonly fieldErrors?: Record<string, string[]>
    readonly traceId?: string

    constructor(status: number, body: ProblemDetailsBody | null) {
        super(body?.detail ?? body?.title ?? `Запрос завершился с кодом ${status}`)
        this.name = 'ApiError'
        this.status = status
        this.code = body?.code
        this.fieldErrors = body?.errors
        this.traceId = body?.traceId
    }
}

export function isApiError(error: unknown): error is ApiError {
    return error instanceof ApiError
}

export type SessionRefresher = () => Promise<boolean>

let refresher: SessionRefresher | null = null

/** Регистрирует функцию обновления сессии (вызывается из auth-фичи). */
export function setSessionRefresher(fn: SessionRefresher | null): void {
    refresher = fn
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ApiRequestOptions {
    method?: HttpMethod
    body?: unknown
    signal?: AbortSignal
    /** Не подставлять access-токен (публичные эндпоинты) */
    anonymous?: boolean
    /** Не пытаться обновить сессию при 401 (login/refresh/logout) */
    skipRefresh?: boolean
    /** Предел ожидания ответа, мс (по умолчанию 15 с) */
    timeoutMs?: number
}

/** Метка Service Worker: ответ отдан из кэша, сети не было */
const CACHE_HEADER = 'x-grasp-cache'
const DEFAULT_TIMEOUT_MS = 15_000

function url(path: string): string {
    return `${appConfig.apiBaseUrl}${path}`
}

async function readProblem(response: Response): Promise<ProblemDetailsBody | null> {
    const text = await response.text().catch(() => '')
    if (!text) return null
    try {
        return JSON.parse(text) as ProblemDetailsBody
    } catch {
        return { detail: text.slice(0, 300) }
    }
}

async function send(path: string, options: ApiRequestOptions): Promise<Response> {
    const { method = 'GET', body, signal, anonymous, timeoutMs = DEFAULT_TIMEOUT_MS } = options
    const headers: Record<string, string> = { Accept: 'application/json, application/problem+json' }

    if (body !== undefined) headers['Content-Type'] = 'application/json'

    if (!anonymous) {
        const token = useAuthStore.getState().tokens?.accessToken
        if (token) headers.Authorization = `Bearer ${token}`
    }

    const controller = signal ? null : new AbortController()
    let timedOut = false
    const timer = controller
        ? setTimeout(() => {
              timedOut = true
              controller.abort()
          }, timeoutMs)
        : null

    try {
        return await fetch(url(path), {
            method,
            headers,
            signal: signal ?? controller?.signal,
            body: body === undefined ? undefined : JSON.stringify(body),
        })
    } catch (error) {
        if (timedOut) {
            throw new ApiError(0, {
                detail: 'Сервер не отвечает. Проверьте соединение и повторите попытку.',
            })
        }
        throw error
    } finally {
        if (timer) clearTimeout(timer)
    }
}

/** Отправляет запрос и поддерживает статус связи в актуальном состоянии. */
async function perform(path: string, options: ApiRequestOptions): Promise<Response> {
    try {
        const response = await send(path, options)
        if (!response.headers.get(CACHE_HEADER)) {
            useNetworkStore.getState().markReachable()
        }
        return response
    } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
            useNetworkStore.getState().markOffline()
        }
        throw error
    }
}

/**
 * Запрос к API. 204 и пустое тело возвращают undefined.
 * При 401 (если не отключено) сессия обновляется и запрос повторяется один раз.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    let response = await perform(path, options)

    if (response.status === 401 && !options.skipRefresh && refresher) {
        const refreshed = await refresher()
        if (refreshed) {
            response = await perform(path, options)
        }
    }

    if (!response.ok) {
        throw new ApiError(response.status, await readProblem(response))
    }

    if (response.status === 204) {
        return undefined as T
    }

    const text = await response.text()
    if (!text) {
        return undefined as T
    }

    return JSON.parse(text) as T
}
