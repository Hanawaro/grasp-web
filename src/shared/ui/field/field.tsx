import * as React from 'react'
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

/*
 * Базовые полевые компоненты (presentational).
 * Стиль iOS: filled-поля без рамки (systemFill), системный радиус 8px,
 * синий focus-ring; ошибка — красное кольцо через aria-invalid, чтобы
 * сохранить семантику и упростить работу с RHF.
 *
 * min-w-0/max-w-full обязательны: нативные date/time на мобильных имеют
 * широкую intrinsic-ширину и иначе вылезают из контейнера в grid/flex.
 * Шрифт 16px на мобильных — иначе iOS зумит страницу при фокусе.
 */

const fieldBase = [
    'w-full min-w-0 max-w-full rounded-lg border-0 bg-fill-tertiary px-3',
    'text-[16px] [@media(hover:hover)]:text-[15px] text-foreground',
    'placeholder:text-label-tertiary',
    'transition-colors duration-200 ease-out',
    'focus-visible:outline-none focus-visible:bg-fill-secondary',
    'disabled:cursor-not-allowed disabled:opacity-40',
    'aria-[invalid=true]:bg-danger/5 aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-danger/60',
    /* спиннеры числовых полей не нужны: шаг задаётся атрибутами */
    '[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
    /* вертикальное выравнивание нативных контролов даты/времени */
    '[&::-webkit-datetime-edit]:p-0 [&::-webkit-datetime-edit-fields-wrapper]:p-0',
]

export const Input = React.forwardRef<
    HTMLInputElement,
    React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
    <input
        type={type}
        ref={ref}
        className={cn(
            fieldBase,
            'flex h-9',
            /* на не-Apple платформах оставляем место под свою иконку (см. index.css) */
            (type === 'date' || type === 'time' || type === 'datetime-local') && 'pr-9',
            className,
        )}
        {...props}
    />
))
Input.displayName = 'Input'

export const PasswordInput = React.forwardRef<
    HTMLInputElement,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>
>(({ className, ...props }, ref) => {
    const [visible, setVisible] = useState(false)

    return (
        <div className={cn('relative w-full min-w-0', className)}>
            <input
                ref={ref}
                type={visible ? 'text' : 'password'}
                className={cn(fieldBase, 'flex h-9 pr-10')}
                {...props}
            />
            <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
                aria-pressed={visible}
                title={visible ? 'Скрыть пароль' : 'Показать пароль'}
                className={cn(
                    'absolute right-1 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center',
                    'rounded-md text-label-tertiary transition-colors hover:text-foreground',
                    'focus-visible:outline-none focus-visible:text-foreground',
                )}
            >
                {visible ? (
                    <EyeOff className="h-4 w-4" aria-hidden />
                ) : (
                    <Eye className="h-4 w-4" aria-hidden />
                )}
            </button>
        </div>
    )
})
PasswordInput.displayName = 'PasswordInput'

export interface FieldProps {
    label?: string
    error?: string
    hint?: string
    htmlFor?: string
    required?: boolean
    id?: string
    className?: string
    children: React.ReactNode
}

/**
 * Compound- компонент поля: объединяет label + control + hint/error.
 * Инкапсулирует общую разметку форм (DRY) и даёт стабильный «контракт» полям.
 */
export function Field({
    label,
    error,
    hint,
    htmlFor,
    required,
    id,
    className,
    children,
}: FieldProps) {
    const describedBy = [
        id && error ? `${id}-error` : null,
        id && hint && !error ? `${id}-hint` : null,
    ]
        .filter(Boolean)
        .join(' ')
    return (
        <div className={cn('flex min-w-0 flex-col gap-1', className)}>
            {label && (
                <label
                    htmlFor={htmlFor ?? id}
                    className="text-footnote font-medium text-label-secondary"
                >
                    {required && <span className="mr-1 text-danger">*</span>}
                    {label}
                </label>
            )}
            {children}
            {error && (
                <p
                    id={id ? `${id}-error` : undefined}
                    className="text-caption-1 text-danger"
                    role="alert"
                >
                    {error}
                </p>
            )}
            {!error && hint && id && (
                <p id={`${id}-hint`} className="text-caption-1 text-label-tertiary">
                    {hint}
                </p>
            )}
            {/* для скринридеров связываем сообщения */}
            <span id={describedBy || undefined} hidden />
        </div>
    )
}
