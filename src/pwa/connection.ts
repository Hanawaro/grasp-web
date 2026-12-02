import { useNetworkStore } from '@/stores/network'

/*
 * Проверка связи с API и её периодичность.
 *
 * navigator.onLine врёт: сеть может быть, а сервер лежать. Поэтому
 * доступность определяется реальным запросом к API — без токена и без
 * побочных эффектов (неавторизованный GET вернёт 401, и это уже ответ).
 * Запрос помечен заголовком x-grasp-probe, и Service Worker пропускает
 * его к сети напрямую: иначе кэш отдал бы старый ответ и «соединение»
 * восстанавливалось бы на бумаге.
 *
 * После восстановления связи приложение показывает «Обновление» и
 * дожидается перезапроса активных query, как в Telegram.
 */

const PROBE_URL = '/api/v1/users/me'
const PROBE_HEADER = 'x-grasp-probe'
const PROBE_TIMEOUT_MS = 4000
/** Как часто проверяем сервер, пока связи нет */
const RETRY_DELAY_MS = 10_000
/** Редкая проверка при нормальной работе — связь может пропасть незаметно */
const IDLE_DELAY_MS = 15_000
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

/**
 * Подписка на сетевые события, периодическая проверка и обновление query
 * после восстановления связи. Возвращает функцию отписки.
 */
export function startConnectionMonitor(refresh: RefreshQueries): () => void {
  const store = useNetworkStore.getState()
  let stopped = false
  let running = false
  let timer: number | undefined

  const scheduleNext = (): void => {
    window.clearTimeout(timer)
    const reachable = useNetworkStore.getState().status === 'online'
    timer = window.setTimeout(() => void run(), reachable ? IDLE_DELAY_MS : RETRY_DELAY_MS)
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

  const run = async (): Promise<void> => {
    if (stopped || running) return
    running = true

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

      /* Рутинная проверка при рабочей связи не должна мигать «Обновлением» */
      if (!wasOnline) await syncQueries()
      if (stopped) return

      useNetworkStore.getState().markOnline()
    } finally {
      running = false
      if (!stopped) scheduleNext()
    }
  }

  const onOnline = (): void => {
    void run()
  }
  const onOffline = (): void => {
    useNetworkStore.getState().markOffline()
    scheduleNext()
  }
  const onVisible = (): void => {
    if (document.visibilityState === 'visible') void run()
  }
  /* Возврат в приложение (вкладка, standalone) — сразу проверяем связь */
  const onFocus = (): void => {
    void run()
  }

  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)
  window.addEventListener('focus', onFocus)
  window.addEventListener('pageshow', onFocus)
  document.addEventListener('visibilitychange', onVisible)

  /* Проверяем связь сразу при заходе в приложение */
  void run()

  return () => {
    stopped = true
    window.clearTimeout(timer)
    window.removeEventListener('online', onOnline)
    window.removeEventListener('offline', onOffline)
    window.removeEventListener('focus', onFocus)
    window.removeEventListener('pageshow', onFocus)
    document.removeEventListener('visibilitychange', onVisible)
    store.setStatus('checking')
  }
}
