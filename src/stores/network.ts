import { create } from 'zustand'

/*
 * Состояние сети и офлайн-очереди для интерфейса.
 * Браузер сообщает о потере/появлении сети событиями online/offline,
 * Service Worker — сообщениями о том, что запросы встали в очередь
 * или уже отправлены. Точный размер очереди живёт в SW (IndexedDB),
 * сюда передаётся только флаг «есть что синхронизировать».
 */

export type NetworkStatus = 'online' | 'offline' | 'syncing'

interface NetworkState {
  online: boolean
  /** Есть запросы, ожидающие отправки */
  pending: boolean
  setOnline: (online: boolean) => void
  setPending: (pending: boolean) => void
}

export const useNetworkStore = create<NetworkState>((set) => ({
  online: typeof navigator === 'undefined' ? true : navigator.onLine,
  pending: false,
  setOnline: (online) => set({ online }),
  setPending: (pending) => set({ pending }),
}))

/** Итоговый статус для индикатора: офлайн важнее очереди */
export function selectNetworkStatus(state: NetworkState): NetworkStatus {
  if (!state.online) return 'offline'
  if (state.pending) return 'syncing'
  return 'online'
}
