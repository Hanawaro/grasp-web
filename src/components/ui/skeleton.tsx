import * as React from 'react'
import { cn } from '@/lib/utils'

/** Скелетон-заглушка. Работает как стилевой компонент: без бизнес-логики. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-lg bg-muted', className)}
      aria-busy="true"
      aria-hidden="true"
      {...props}
    />
  )
}
