import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ShowcaseBlockProps {
  title: string
  description?: string
  /** Группировка демо-ячеек */
  children: React.ReactNode
  /** Сниппет кода / props (необязательно) */
  code?: string
}

/**
 * Единый каркас демо-блока: заголовок + описание + поверхность демо + код.
 * Используется во всех секциях витрины, чтобы дизайн оставался однородным.
 * Поверхность — карточка на grouped-фоне, как в iOS Settings.
 */
export function ShowcaseBlock({ title, description, children, code }: ShowcaseBlockProps) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-headline text-foreground">{title}</h3>
        {description && <p className="mt-0.5 text-footnote text-label-secondary">{description}</p>}
      </div>
      <div className="rounded-2xl border border-card-border bg-card p-4 sm:p-5">{children}</div>
      {code && (
        <details className="group overflow-hidden rounded-xl border border-separator bg-card">
          <summary className="cursor-pointer px-4 py-2 text-caption-1 font-medium text-label-secondary transition-colors hover:text-foreground">
            Сниппет / props
          </summary>
          <pre className="overflow-x-auto border-t border-separator px-4 py-3 text-caption-1 leading-relaxed text-label-secondary">
            <code>{code}</code>
          </pre>
        </details>
      )}
    </section>
  )
}

/** Ряд демо-элементов с переносом */
export function DemoRow({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-wrap items-center gap-3', className)} {...props} />
}

/** Подпись к демо-элементу */
export function DemoCell(props: React.HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props
  return <div className={cn('flex flex-col items-start gap-2', className)} {...rest} />
}

/** Метка состояния демо (default/hover/focus/…) */
export function StateLabel({ children }: { children: React.ReactNode }) {
  return <span className="text-caption-2 font-semibold uppercase tracking-wide text-label-secondary">{children}</span>
}

/** Вертикальная колонка состояний одного элемента (default/hover/disabled/focus) */
export function StateStack({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col items-start gap-2', className)} {...props} />
}
