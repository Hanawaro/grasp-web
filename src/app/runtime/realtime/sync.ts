import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr'
import { appConfig } from '@/shared/config/env'
import { refreshSession } from '@/shared/domain/session/session-refresh'
import { reportRealtimeConnected, reportRealtimeDisconnected } from '@/app/runtime/pwa/connection'
import { useAuthStore } from '@/shared/stores/session-store'

/*
 * Realtime-канал изменений между устройствами пользователя.
 *
 * Соединение идёт прямо в Grasp.Api: /hubs/sync на том же адресе, что и REST
 * (в dev — :5169, в проде — origin приложения). SignalR сам выбирает
 * WebSocket; при https страницы это wss, то есть канал шифруется TLS.
 * Access-токен передаётся через accessTokenFactory: браузерный WebSocket
 * не умеет заголовок Authorization, поэтому SignalR кладёт токен в query.
 */

type AppsOrderHandler = (order: string[]) => void

const appsOrderHandlers = new Set<AppsOrderHandler>()

/** Подписка на смену порядка карточек в других сессиях. */
export function onAppsOrderChanged(handler: AppsOrderHandler): () => void {
    appsOrderHandlers.add(handler)
    return () => {
        appsOrderHandlers.delete(handler)
    }
}

type SessionsHandler = () => void

const sessionsHandlers = new Set<SessionsHandler>()

/** Подписка на изменение списка открытых сессий (вход/выход на другом устройстве). */
export function onSessionsChanged(handler: SessionsHandler): () => void {
    sessionsHandlers.add(handler)
    return () => {
        sessionsHandlers.delete(handler)
    }
}

function hubUrl(): string {
    const base = appConfig.apiBaseUrl || window.location.origin
    return `${base.replace(/\/+$/, '')}/hubs/sync`
}

let connection: HubConnection | null = null
let retryTimer: number | undefined
let stopped = true

async function connect(): Promise<void> {
    if (stopped || !useAuthStore.getState().tokens) return
    if (connection) return

    const hub = new HubConnectionBuilder()
        .withUrl(hubUrl(), {
            accessTokenFactory: () => useAuthStore.getState().tokens?.accessToken ?? '',
            /* Токен идёт в query, cookie не нужны: иначе CORS требует явный origin */
            withCredentials: false,
        })
        .withAutomaticReconnect([0, 2_000, 5_000, 10_000, 30_000])
        .configureLogging(LogLevel.Warning)
        .build()

    hub.on('appsOrderChanged', (order: string[]) => {
        if (Array.isArray(order)) {
            appsOrderHandlers.forEach((handler) => handler(order))
        }
    })

    hub.on('sessionsChanged', () => {
        sessionsHandlers.forEach((handler) => handler())
    })

    hub.onreconnecting(() => {
        /* Сокет порвался — это самый быстрый сигнал об обрыве связи */
        reportRealtimeDisconnected()
    })

    hub.onreconnected(() => {
        reportRealtimeConnected()
    })

    hub.onclose(async (error) => {
        connection = null
        if (stopped) return

        reportRealtimeDisconnected()

        /* Истёк access-токен — обновляем сессию и пробуем снова */
        if (error && /40[13]/.test(error.message)) {
            await refreshSession().catch(() => false)
        }

        retryTimer = window.setTimeout(() => void connect(), 5_000)
    })

    connection = hub

    try {
        await hub.start()
        reportRealtimeConnected()
    } catch {
        /* Сервер недоступен: повторим, когда появится сеть или по таймеру */
        connection = null
        if (!stopped) retryTimer = window.setTimeout(() => void connect(), 5_000)
    }
}

/** Запускает realtime для текущей сессии; возвращает функцию остановки. */
export function startRealtime(): () => void {
    stopped = false
    void connect()

    const onOnline = (): void => {
        void connect()
    }
    window.addEventListener('online', onOnline)

    return () => {
        stopped = true
        window.clearTimeout(retryTimer)
        window.removeEventListener('online', onOnline)

        const current = connection
        connection = null
        void current?.stop()
    }
}
