import { create } from 'zustand'

/*
 * Состояние связи с сервером для интерфейса.
 *
 * navigator.onLine знает только про сеть устройства, поэтому статус
 * уточняется активной проверкой API (pwa/connection.ts):
 *  - checking — проверяем связь (старт приложения, возврат сети);
 *  - offline  — сервер недоступен, проверка повторяется в фоне;
 *  - updating — связь есть, обновляем данные (все активные query);
 *  - online   — всё актуально, можно показывать обычный заголовок.
 *
 * «Обновление» относится только к проверке связи и обновлению query,
 * а не к отдельным запросам внутри страниц.
 */

export type ConnectionStatus = 'online' | 'checking' | 'offline' | 'updating'

interface NetworkState {
    status: ConnectionStatus
    setStatus: (status: ConnectionStatus) => void
    /** Подтверждённая связь (мониторинг) */
    markOnline: () => void
    /** Ответ сервера на обычный запрос — не сбивает фазы «Соединение/Обновление» */
    markReachable: () => void
    markOffline: () => void
}

export const useNetworkStore = create<NetworkState>((set) => ({
    /* На старте всегда показываем проверку связи, даже если сеть есть */
    status: 'checking',
    setStatus: (status) => set({ status }),
    markOnline: () => set({ status: 'online' }),
    markReachable: () =>
        set((state) =>
            state.status === 'online' || state.status === 'offline' ? { status: 'online' } : state,
        ),
    markOffline: () => set({ status: 'offline' }),
}))
