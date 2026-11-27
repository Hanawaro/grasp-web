import { cn } from '@/lib/utils'

interface SuspenseFallbackProps {
  /** Число строк-скелетонов */
  rows?: number
  className?: string
}

/** Скелетон-заглушка для ленивых роутов (Suspense fallback) */
export function PageFallback({ rows = 6, className }: SuspenseFallbackProps) {
  return (
    <div className={cn('mx-auto w-full max-w-5xl space-y-4 p-6', className)} aria-busy="true">
      <div className="h-8 w-1/2 animate-pulse rounded-lg bg-muted" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  )
}
