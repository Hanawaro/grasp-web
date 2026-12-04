import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNetworkStore } from '@/app/runtime/network-store'
import { startConnectionMonitor } from '@/app/runtime/pwa/connection'

/*
 * Связка приложения с проверкой соединения: поднимает мониторинг
 * (старт приложения, online/offline, состояние сокета, возврат вкладки)
 * и обновляет все активные query после восстановления связи.
 * Периодического опроса нет — health-запрос идёт только при потере связи.
 * Ничего не рисует — статус читают шапка и CSS через html[data-network].
 */
export function ConnectionBridge() {
    const status = useNetworkStore((s) => s.status)
    const queryClient = useQueryClient()

    useEffect(
        () => startConnectionMonitor(() => queryClient.refetchQueries({ type: 'active' })),
        [queryClient],
    )

    useEffect(() => {
        document.documentElement.dataset.network = status
    }, [status])

    return null
}
