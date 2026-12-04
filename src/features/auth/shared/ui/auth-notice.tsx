import type { ReactNode } from 'react'
import { CheckCircle2, type LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface AuthNoticeProps {
    icon?: LucideIcon
    tone?: 'success' | 'neutral'
    title: string
    children?: ReactNode
    actions?: ReactNode
}

/** Экран-подтверждение: письмо отправлено, пароль изменён и т.п. */
export function AuthNotice({
    icon: Icon = CheckCircle2,
    tone = 'success',
    title,
    children,
    actions,
}: AuthNoticeProps) {
    return (
        <div className="flex flex-col items-center py-2 text-center">
            <span
                className={cn(
                    'mb-3 flex h-12 w-12 items-center justify-center rounded-full',
                    tone === 'success'
                        ? 'bg-system-green/15 text-success-text'
                        : 'bg-fill text-label-secondary',
                )}
            >
                <Icon className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="text-headline text-foreground">{title}</h2>
            {children && (
                <div className="mt-1.5 text-footnote text-muted-foreground">{children}</div>
            )}
            {actions && <div className="mt-5 flex w-full flex-col gap-2">{actions}</div>}
        </div>
    )
}
