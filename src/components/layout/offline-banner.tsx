import { CloudOff, CloudUpload } from 'lucide-react'
import { useNetworkStore, selectNetworkStatus } from '@/stores/network'
import { requestReplay } from '@/pwa/offline'
import { cn } from '@/lib/utils'

/*
 * Индикатор сети под шапкой: «Офлайн» или «Ждут синхронизации».
 * В обычном состоянии не занимает места (ничего не рендерит), поэтому
 * не двигает интерфейс. Тап по «ждут синхронизации» пробует отправить
 * очередь немедленно.
 */
export function OfflineBanner() {
  const status = useNetworkStore(selectNetworkStatus)
  const online = useNetworkStore((s) => s.online)
  const pending = useNetworkStore((s) => s.pending)

  if (status === 'online') return null

  const offline = !online
  const Icon = offline ? CloudOff : CloudUpload

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-center gap-2 border-b px-4 py-1.5 text-caption-1 font-medium',
        offline
          ? 'border-separator bg-system-orange/12 text-warning-text'
          : 'border-separator bg-system-blue/10 text-primary-text',
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {offline ? (
        <span>Нет соединения. Изменения сохраняются и отправятся позже.</span>
      ) : pending ? (
        <button
          type="button"
          onClick={requestReplay}
          className="cursor-pointer underline-offset-2 hover:underline"
        >
          Есть изменения для отправки — синхронизировать
        </button>
      ) : null}
    </div>
  )
}
