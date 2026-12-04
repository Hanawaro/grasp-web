import { create } from 'zustand'

export type ToastVariant = 'default' | 'success' | 'danger' | 'warning' | 'info'

export interface ToastAction {
    label: string
    onClick: () => void
}

export interface ToastInput {
    title: string
    description?: string
    variant?: ToastVariant
    duration?: number
    /** Кнопка действия, например «Обновить» для новой версии приложения */
    action?: ToastAction
}

export interface Toast extends Required<Pick<ToastInput, 'title' | 'duration'>> {
    id: string
    description?: string
    variant: ToastVariant
    action?: ToastAction
    /** Тост уже закрывается: элемент остаётся смонтированным, пока играет анимация */
    closing?: boolean
}

interface ToastState {
    toasts: Toast[]
    push: (input: ToastInput) => string
    dismiss: (id: string) => void
    clear: () => void
}

let counter = 0

/** Длительность CSS-анимации исчезновения (см. --animate-toast-out) */
const EXIT_MS = 180

/**
 * Клиентское хранилище тостов. Управляется вручную (не через Radix-поставщик),
 * чтобы сериализация стратегии вариантов и duration оставались декларативными.
 * Хранилище держится вне React за счёт zustand — устойчиво к re-render.
 * dismiss ставит флаг closing и удаляет тост после exit-анимации, иначе
 * элемент исчезал бы мгновенно, без визуального закрытия.
 */
export const useToastStore = create<ToastState>((set, get) => ({
    toasts: [],
    push: ({ title, description, variant = 'default', duration = 4000, action }) => {
        const id = `toast-${Date.now()}-${counter++}`
        set((s) => ({
            toasts: [...s.toasts, { id, title, description, variant, duration, action }],
        }))
        return id
    },
    dismiss: (id) => {
        const toast = get().toasts.find((t) => t.id === id)
        if (!toast || toast.closing) return
        set((s) => ({ toasts: s.toasts.map((t) => (t.id === id ? { ...t, closing: true } : t)) }))
        setTimeout(() => {
            set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
        }, EXIT_MS)
    },
    clear: () => set({ toasts: [] }),
}))
