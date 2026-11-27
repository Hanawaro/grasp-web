import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  [
    'inline-flex items-center gap-1 rounded-full px-2 py-1 text-caption-1 font-semibold leading-none whitespace-nowrap',
    'transition-colors duration-200',
  ],
  {
    variants: {
      variant: {
        default: 'bg-fill-secondary text-label-secondary',
        primary: 'bg-primary/12 text-primary-text',
        success: 'bg-success/15 text-success-text',
        warning: 'bg-warning/15 text-warning-text',
        danger: 'bg-danger/15 text-danger-text',
        info: 'bg-info/12 text-primary-text',
        outline: 'border border-separator text-foreground',
        glass: 'glass text-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  /** Круглый индикатор-точка перед текстом */
  dot?: boolean
}

export function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  )
}

export { badgeVariants }
