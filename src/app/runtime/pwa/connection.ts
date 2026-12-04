import { appConfig } from '@/shared/config/env'
import { useNetworkStore } from '@/app/runtime/network-store'

/*
 * Отслеживание связи с API.
 *
 * Задача — заметить обрыв связи у устройства (мобильная сеть, смена Wi-Fi,
 * фильтрация трафика), а не опрашивать сервер по таймеру. Поэтому в обычной
 * работе запросов нет вообще:
 *  - сеть пропала → событие offline браузера, статус «Соединение» сразу;
 *  - сеть вернулась → одно подтверждение запросом к /api/v1/health;
 *  - пока статус offline — повтор раз в RETRY_DELAY_MS, и только тогда
 *    в Network появляются health-запросы;
 *  - возврат во вкладку после долгого отсутствия — одно подтверждение,
 *    потому что в фоне таймеры и сокеты могут «залипнуть».
 *
 * SignalR-сокет (realtime/sync.ts) сообщает о своём состоянии через
 * reportRealtimeConnected/Disconnected — это ещё один бесплатный детектор.
 * Адрес пробы берётся из appConfig.apiBaseUrl (в dev — бэкенд на :5169),
 * заголовок x-grasp-probe заставляет Service Worker пропустить запрос к сети.
 */

const PROBE_URL = `${appConfig.apiBaseUrl}/api/v1/health`
const PROBE_HEADER = 'x-grasp-probe'
const PROBE_TIMEOUT_MS = 4000
/** Повтор проверки, пока связи нет */
const RETRY_DELAY_MS = 8_000
/** Возврат во вкладку после паузы — подтверждаем связь одним запросом */
const HIDDEN_REFRESH_MS = 2 * 60_000
/** Минимум, на который показываем «Обновление» — чтобы не мигало */
const MIN_UPDATING_MS = 450

export type RefreshQueries = () => Promise<unknown>

/** true — сервер ответил (любой код < 500), false — сеть/сервер недоступны */
async function probeConnection(): Promise<boolean> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS)

    try {
        const response = await fetch(PROBE_URL, {
            method: 'GET',
            cache: 'no-store',
            headers: { [PROBE_HEADER]: '1' },
            signal: controller.signal,
        })
        /* 502/503/504 — прокси жив, бэкенд нет */
        return response.status < 500
    } catch {
        return false
    } finally {
        clearTimeout(timer)
    }
}

function wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Сокет подключился — связь есть (не сбивает фазы «Соединение/Обновление») */
export function reportRealtimeConnected(): void {
    useNetworkStore.getState().markReachable()
}

/** Сокет потерял соединение — показываем «Соединение» и включаем повтор */
export function reportRealtimeDisconnected(): void {
    useNetworkStore.getState().markOffline()
}

/**
 * Подписка на события сети и сокета. Возвращает функцию отписки.
 */
export function startConnectionMonitor(refresh: RefreshQueries): () => void {
    let stopped = false
    let running = false
    let timer: number | undefined
    let hiddenAt: number | null = null

    const clearTimer = (): void => {
        if (timer !== undefined) {
            window.clearTimeout(timer)
            timer = undefined
        }
    }

    const scheduleRetry = (): void => {
        if (stopped) return
        clearTimer()
        timer = window.setTimeout(() => void run(), RETRY_DELAY_MS)
    }

    /* Обновление данных: пока идёт — в шапке «Обновление» */
    const syncQueries = async (): Promise<void> => {
        useNetworkStore.getState().setStatus('updating')
        const startedAt = Date.now()
        try {
            await refresh()
        } catch {
            /* Частные ошибки query не должны ломать статус связи */
        }
        const rest = MIN_UPDATING_MS - (Date.now() - startedAt)
        if (rest > 0) await wait(rest)
    }

    const run = async (options: { refresh?: boolean } = {}): Promise<void> => {
        if (stopped || running) return
        running = true
        clearTimer()

        try {
            if (!navigator.onLine) {
                useNetworkStore.getState().markOffline()
                return
            }

            const wasOnline = useNetworkStore.getState().status === 'online'
            const reachable = await probeConnection()
            if (stopped) return

            if (!reachable) {
                useNetworkStore.getState().markOffline()
                return
            }

            /* «Обновление» — только при возврате связи или после долгой паузы */
            if (!wasOnline || options.refresh) await syncQueries()
            if (stopped) return

            useNetworkStore.getState().markOnline()
        } finally {
            running = false
            if (!stopped && useNetworkStore.getState().status === 'offline') scheduleRetry()
        }
    }

    /* Статус мог смениться извне (сокет) — поддерживаем цикл повторов */
    const unsubscribe = useNetworkStore.subscribe((state, previous) => {
        if (state.status === 'offline' && previous.status !== 'offline') scheduleRetry()
        if (state.status === 'online') clearTimer()
    })

    const onOnline = (): void => {
        void run()
    }

    const onOffline = (): void => {
        useNetworkStore.getState().markOffline()
        scheduleRetry()
    }

    const onVisibility = (): void => {
        if (document.visibilityState === 'hidden') {
            hiddenAt = Date.now()
            return
        }

        const away = hiddenAt === null ? 0 : Date.now() - hiddenAt
        hiddenAt = null

        if (useNetworkStore.getState().status !== 'online') {
            void run()
        } else if (away > HIDDEN_REFRESH_MS) {
            void run({ refresh: true })
        }
    }

    /* Возврат в приложение (вкладка, standalone) при потере связи */
    const onFocus = (): void => {
        if (useNetworkStore.getState().status !== 'online') void run()
    }

    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('focus', onFocus)
    window.addEventListener('pageshow', onFocus)
    document.addEventListener('visibilitychange', onVisibility)

    if (navigator.onLine) {
        hiddenAt = document.visibilityState === 'hidden' ? Date.now() : null
        /* Одна проверка при старте: до неё статус «Соединение» */
        void run()
    } else {
        useNetworkStore.getState().markOffline()
    }

    return () => {
        stopped = true
        clearTimer()
        unsubscribe()
        window.removeEventListener('online', onOnline)
        window.removeEventListener('offline', onOffline)
        window.removeEventListener('focus', onFocus)
        window.removeEventListener('pageshow', onFocus)
        document.removeEventListener('visibilitychange', onVisibility)
        useNetworkStore.getState().setStatus('checking')
    }
}
