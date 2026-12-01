import { useEffect } from 'react'
import { useNetworkStore, selectNetworkStatus } from '@/stores/network'
import { useToastStore } from '@/stores/toast'
import { setupOffline } from '@/pwa/offline'

/*
 * Связка приложения с сетью и Service Worker:
 *  - тосты при потере/восстановлении соединения и по завершении
 *    синхронизации офлайн-очереди;
 *  - предложение обновиться, когда вышла новая версия приложения.
 * Компонент ничего не рисует; индикатор сети читает тот же стор.
 */
export function OfflineSyncBridge() {
  const toast = useToastStore((s) => s.push)
  const status = useNetworkStore(selectNetworkStatus)

  useEffect(() => {
    return setupOffline({
      onUpdateReady: (activate) => {
        toast({
          title: 'Доступно обновление',
          description: 'Перезагрузите, чтобы получить новую версию.',
          variant: 'info',
          duration: 20000,
          action: { label: 'Обновить', onClick: activate },
        })
      },
    })
  }, [toast])

  /* CSS может подсветить индикатор: html[data-network="offline"] */
  useEffect(() => {
    document.documentElement.dataset.network = status
  }, [status])

  return null
}
