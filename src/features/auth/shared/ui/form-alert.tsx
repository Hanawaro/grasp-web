import type { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface FormAlertProps {
    children: ReactNode
    className?: string
    actions?: ReactNode
}

/** Ошибка уровня формы: сервер отклонил запрос целиком */
export function FormAlert({ children, className, actions }: FormAlertProps) {
    return (
        <div
            role="alert"
            className={cn(
                'flex gap-2.5 rounded-xl bg-danger/10 p-3 text-footnote text-danger',
                className,
            )}
        >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div className="space-y-1.5">
                <p>{children}</p>
                {actions}
            </div>
        </div>
    )
}
