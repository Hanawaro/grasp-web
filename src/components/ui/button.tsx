import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

/*
 * Button — компонент со стратегией вариантов (Strategy pattern через CVA).
 * Варианты, размеры и состояния инкапсулированы в cva-конфиг и типизируются
 * через VariantProps. Поддерживает asChild через Radix Slot для composition
 * с роутерными ссылками.
 */

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg',
    'font-semibold tracking-[-0.01em] transition-colors duration-200 ease-out select-none',
    'disabled:pointer-events-none disabled:opacity-40',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary/80 focus-visible:bg-primary-hover',
        secondary:
          'bg-fill text-foreground hover:bg-fill-secondary active:bg-fill-secondary focus-visible:bg-fill-secondary data-[state=open]:bg-fill-secondary',
        ghost:
          'bg-transparent text-primary hover:bg-fill-quaternary active:bg-fill focus-visible:bg-fill-quaternary data-[state=open]:bg-fill',
        danger: 'bg-danger text-danger-foreground hover:bg-danger/90 active:bg-danger/80 focus-visible:bg-danger/90',
        outline:
          'border border-separator bg-transparent text-primary hover:bg-fill-quaternary active:bg-fill focus-visible:bg-fill-quaternary data-[state=open]:bg-fill',
        glass: 'glass text-foreground hover:bg-glass-strong active:bg-glass-strong',
      },
      size: {
        sm: 'h-7 rounded-md px-2.5 text-footnote',
        md: 'h-9 px-3 text-[15px]',
        lg: 'h-11 px-4 text-[17px]',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Показывает спиннер и блокирует клики */
  loading?: boolean
  /** Рендерит как child-элемент (Radix Slot) для ссылок/роутера */
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, disabled, asChild, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        /* asChild рендерит <a>/<Link>: атрибут disabled на них невалиден */
        disabled={asChild ? undefined : disabled || loading}
        aria-disabled={asChild && (disabled || loading) ? true : undefined}
        aria-busy={loading || undefined}
        {...props}
      >
        {/* Radix Slot требует ровно одного валидного дочернего элемента:
            при asChild отдаём children как есть, без каких-либо соседних узлов.
            Спиннер loading рендерим только для нативного <button>. */}
        {asChild ? (
          children
        ) : (
          <>
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {children}
          </>
        )}
      </Comp>
    )
  },
)
Button.displayName = 'Button'

export { buttonVariants }
