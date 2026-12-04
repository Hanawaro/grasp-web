import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface ListRowProps {
    label?: string
    value?: string
    selectable?: boolean
    children?: ReactNode
    className?: string
}

/** Строка списка: подпись/значение или произвольное содержимое */
export function ListRow({ label, value, selectable = false, children, className }: ListRowProps) {
    return (
        <div className={cn('list-row px-4 py-2.5', className)}>
            {children ?? (
                <>
                    {label && <div className="text-[13px] text-label-secondary">{label}</div>}
                    <div className={cn('truncate text-body', selectable && 'selectable')}>
                        {value}
                    </div>
                </>
            )}
        </div>
    )
}
