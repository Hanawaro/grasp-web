import * as React from 'react'
import * as RadixToast from '@radix-ui/react-toast'
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { useToastStore, type Toast, type ToastVariant } from '@/stores/toast'

/*
 * Toast — система уведомлений. Состояние в zustand, рендеринг через Radix
 * Toast (viewport, ARIA live region), анимации — на CSS-кейфреймах по
 * data-state, чтобы появление/исчезание работали без JS-анимаций.
 * Стратегия вариантов (default/success/danger/warning/info) — через cva.
 */

const toastVariants = cva(
  [
    'flex items-start gap-3 rounded-xl border border-card-border bg-card p-3.5 shadow-lg',
    /* Radix держит элемент смонтированным, пока играет анимация закрытия */
    'data-[state=open]:animate-toast-in data-[state=closed]:animate-toast-out',
    'data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)]',
    'data-[swipe=move]:transition-none data-[swipe=cancel]:translate-x-0',
    'data-[swipe=cancel]:transition-transform',
  ],
  {
    variants: {
      variant: {
        default: 'border-l-4 border-l-separator',
        success: 'border-l-4 border-l-system-green',
        danger: 'border-l-4 border-l-system-red',
        warning: 'border-l-4 border-l-system-orange',
        info: 'border-l-4 border-l-system-blue',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

const iconFor = (variant: ToastVariant) => {
  const cls = 'mt-0.5 h-4.5 w-4.5 shrink-0'
  switch (variant) {
    case 'success':
      return <CheckCircle2 className={cn(cls, 'text-system-green')} aria-hidden />
    case 'danger':
      return <AlertCircle className={cn(cls, 'text-system-red')} aria-hidden />
    case 'warning':
      return <AlertTriangle className={cn(cls, 'text-system-orange')} aria-hidden />
    case 'info':
      return <Info className={cn(cls, 'text-system-blue')} aria-hidden />
    default:
      return <Info className={cn(cls, 'text-label-secondary')} aria-hidden />
  }
}

function ToastCard({ toast }: { toast: Toast }) {
  const dismiss = useToastStore((s) => s.dismiss)

  React.useEffect(() => {
    if (toast.duration <= 0) return
    const t = setTimeout(() => dismiss(toast.id), toast.duration)
    return () => clearTimeout(t)
  }, [toast.id, toast.duration, dismiss])

  return (
    <RadixToast.Root
      open={!toast.closing}
      className={cn(toastVariants({ variant: toast.variant }))}
      onOpenChange={(open) => {
        if (!open) dismiss(toast.id)
      }}
    >
      {iconFor(toast.variant)}
      <div className="flex flex-1 flex-col gap-0.5">
        <RadixToast.Title className="text-[15px] font-semibold text-foreground">
          {toast.title}
        </RadixToast.Title>
        {toast.description && (
          <RadixToast.Description className="text-footnote text-label-secondary">
            {toast.description}
          </RadixToast.Description>
        )}
      </div>
      <RadixToast.Close
        className="-m-0.5 shrink-0 rounded-md p-1 text-label-tertiary transition-colors hover:text-foreground"
        aria-label="Закрыть"
      >
        <X className="h-4 w-4" />
      </RadixToast.Close>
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
    <RadixToast.Provider swipeDirection="right" duration={4000} {...props}>
      {children}
      <RadixToast.Viewport className="fixed bottom-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse gap-2 p-4 sm:max-w-sm">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} />
        ))}
      </RadixToast.Viewport>
    </RadixToast.Provider>
  )
}

export type { ToastVariant }
export default ToastProvider
