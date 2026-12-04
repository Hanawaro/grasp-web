import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface ListSectionProps {
    title: string
    children: ReactNode
    className?: string
}

export function ListSection({ title, children, className }: ListSectionProps) {
    return (
        <section className={cn('mb-7', className)}>
            <h2 className="mb-2 px-4 text-[13px] font-normal text-label-secondary">{title}</h2>
            <div className="list-surface">{children}</div>
        </section>
    )
}
