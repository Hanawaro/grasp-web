import { useNetworkStore } from '@/stores/network'
import { useToastStore } from '@/stores/toast'
import './sw-types'

/*
 * Управление Service Worker и синхронизацией.
 * Регистрацию воркера делает vite-plugin-pwa (virtual:pwa-register),
 * здесь — связь интерфейса с ним: статус сети, офлайн-очередь и
 * предложение обновиться, когда вышла новая версия приложения.
 */

let replayRequested = false

/** Просит SW повторить накопленные запросы (сеть вернулась) */
export function requestReplay(): void {
  const registration = getRegistration()
  registration?.active?.postMessage('replay-queue')
  replayRequested = registration !== undefined
}

function getRegistration(): ServiceWorkerRegistration | null {
  const container = navigator.serviceWorker
  return container?.controller ? (container as unknown as ServiceWorkerRegistration) : null
}

export interface OfflineSetupOptions {
  /** Вызывается, когда доступна новая версия сборки */
  onUpdateReady: (activate: () => void) => void
}

/**
 * Подписывает интерфейс на сеть и SW. Возвращает функцию отписки.
 * Вызывается один раз при старте приложения.
 */
export function setupOffline({ onUpdateReady }: OfflineSetupOptions): () => void {
  const network = useNetworkStore.getState()
  const toast = useToastStore.getState().push

  const handleOnline = () => {
    network.setOnline(true)
    toast({ title: 'Соединение восстановлено', variant: 'success' })
    requestReplay()
  }

  const handleOffline = () => {
    network.setOnline(false)
    toast({
      title: 'Нет соединения',
      description: 'Данные сохраняются и отправятся, когда сеть появится.',
      variant: 'warning',
    })
  }

  const handleMessage = (event: MessageEvent) => {
    const data = event.data as { type?: string } | undefined
    if (data?.type === 'sync-outbox') network.setPending(true)
    if (data?.type === 'sync-done') {
      network.setPending(false)
      toast({ title: 'Изменения синхронизированы', variant: 'success' })
    }
    if (data?.type === 'queued') network.setPending(true)
  }

  const onSwMessage = (event: MessageEvent) => handleMessage(event)

  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  navigator.serviceWorker?.addEventListener('message', onSwMessage)

  // Новый воркер встал на ожидание — предлагаем перезагрузить приложение
  navigator.serviceWorker?.ready
    .then((registration) => {
      const offer = () => onUpdateReady(() => registration.waiting?.postMessage({ type: 'SKIP_WAITING' }))
      if (registration.waiting && navigator.serviceWorker.controller) offer()
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing
        installing?.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) offer()
        })
      })
    })
    .catch(() => undefined)

  // Возврат вкладки на передний план — шанс досинхронизировать очередь
  const onVisible = () => {
    if (document.visibilityState === 'visible' && navigator.onLine) requestReplay()
  }
  document.addEventListener('visibilitychange', onVisible)

  return () => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
    navigator.serviceWorker?.removeEventListener('message', onSwMessage)
    document.removeEventListener('visibilitychange', onVisible)
    replayRequested = false
  }
}

/** Была ли просьба о повторе — нужно для регрессионной проверки в dev */
export function wasReplayRequested(): boolean {
  return replayRequested
}
