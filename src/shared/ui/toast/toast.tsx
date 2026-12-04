import * as React from 'react'
import { useEffect } from 'react'
import * as RadixToast from '@radix-ui/react-toast'
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { glassClassName } from '@/shared/ui/glass-surface/glass-classes'
import { useToastStore, type Toast, type ToastVariant } from '@/shared/stores/toast-store'

/*
 * Toast в духе iOS/ipadOS: компактный баннер-капсула сверху, полупрозрачный
 * материал, цветная иконка без «веб-полоски» слева. Появляется с верхней
 * кромки, уходит свайпом вверх или по таймеру — как системное уведомление.
 * Состояние в zustand, ARIA-обвязка и свайп — на Radix Toast.
 */

type Tone = { badge: string; icon: string }

const TONES: Record<ToastVariant, Tone> = {
    default: { badge: 'bg-fill text-label-secondary', icon: 'text-label-secondary' },
    success: { badge: 'bg-system-green/15', icon: 'text-system-green' },
    danger: { badge: 'bg-system-red/15', icon: 'text-system-red' },
    warning: { badge: 'bg-system-orange/15', icon: 'text-system-orange' },
    info: { badge: 'bg-system-blue/15', icon: 'text-system-blue' },
}

const icons = {
    success: CheckCircle2,
    danger: AlertCircle,
    warning: AlertTriangle,
    info: Info,
    default: Info,
} as const

function ToastCard({ toast }: { toast: Toast }) {
    const dismiss = useToastStore((s) => s.dismiss)
    const tone = TONES[toast.variant]
    const Icon = icons[toast.variant]

    useEffect(() => {
        if (toast.duration <= 0) return
        const t = setTimeout(() => dismiss(toast.id), toast.duration)
        return () => clearTimeout(t)
    }, [toast.id, toast.duration, dismiss])

    return (
        <RadixToast.Root
            open={!toast.closing}
            className={cn(
                `${glassClassName('panel')} pointer-events-auto flex w-full items-start gap-2.5 rounded-[20px] px-3 py-2.5 text-left sm:max-w-sm`,
                'data-[state=open]:animate-toast-in data-[state=closed]:animate-toast-out',
                'data-[swipe=move]:translate-y-[var(--radix-toast-swipe-move-y)]',
                'data-[swipe=move]:transition-none data-[swipe=cancel]:translate-y-0 data-[swipe=cancel]:transition-transform',
            )}
            onOpenChange={(open) => {
                if (!open) dismiss(toast.id)
            }}
        >
            <span
                className={cn(
                    'mt-px flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                    tone.badge,
                )}
            >
                <Icon className={cn('h-[15px] w-[15px]', tone.icon)} aria-hidden />
            </span>

            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <RadixToast.Title className="text-[15px] font-semibold leading-snug text-foreground">
                    {toast.title}
                </RadixToast.Title>
                {toast.description && (
                    <RadixToast.Description className="line-clamp-2 text-[13px] leading-snug text-label-secondary">
                        {toast.description}
                    </RadixToast.Description>
                )}
                {toast.action && (
                    <button
                        type="button"
                        onClick={() => {
                            toast.action?.onClick()
                            dismiss(toast.id)
                        }}
                        className="mt-1 w-fit cursor-pointer text-[13px] font-semibold text-primary active:opacity-60"
                    >
                        {toast.action.label}
                    </button>
                )}
            </div>
        </RadixToast.Root>
    )
}

export interface ToastProviderProps extends React.ComponentPropsWithoutRef<
    typeof RadixToast.Provider
> {
    children: React.ReactNode
}

/** Единый провайдер тостов — подключается в AppProviders */
export function ToastProvider({ children, ...props }: ToastProviderProps) {
    const toasts = useToastStore((s) => s.toasts)
    return (
        <RadixToast.Provider swipeDirection="up" duration={4000} {...props}>
            {children}
            <RadixToast.Viewport
                label="Уведомления"
                className={cn(
                    'fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2 px-3',
                    'pt-[calc(env(safe-area-inset-top)+0.5rem)] sm:px-4',
                )}
            >
                {[...toasts].reverse().map((t) => (
                    <ToastCard key={t.id} toast={t} />
                ))}
            </RadixToast.Viewport>
        </RadixToast.Provider>
    )
}

export type { ToastVariant }
export default ToastProvider
