import { ApiError, isApiError } from '@/api/http'

/*
 * Единый перевод ошибок Grasp.Api в текст для интерфейса.
 * Сервер отдаёт code в problem+json (см. Application/Modules/Auth/Security/
 * AuthErrors.cs) и errors{} с PascalCase-ключами из FluentValidation —
 * приводим ключи к camelCase, чтобы привязать их к полям формы.
 */

export interface AuthErrorView {
    message: string
    /** Код из problem+json, если он известен */
    code?: string
    /** Ошибки по полям формы (camelCase-ключи) */
    fieldErrors?: Record<string, string[]>
}

const CODE_MESSAGES: Record<string, string> = {
    'auth.invalid_credentials': 'Неверный email или пароль.',
    'auth.email_taken': 'Пользователь с таким email уже зарегистрирован.',
    'auth.account_locked':
        'Учётная запись временно заблокирована из-за неудачных попыток входа. Попробуйте через 15 минут.',
    'auth.account_suspended': 'Учётная запись заблокирована администратором.',
    'auth.email_not_confirmed': 'Email не подтверждён. Обратитесь к администратору.',
    'auth.not_authenticated': 'Требуется вход в аккаунт.',
    'auth.forbidden': 'Недостаточно прав для этой операции.',
    rate_limited: 'Слишком много попыток. Подождите минуту и повторите.',
}

function toCamelCase(key: string): string {
    return key.length > 0 ? key[0]!.toLowerCase() + key.slice(1) : key
}

export function normalizeFieldErrors(
    errors: Record<string, string[]> | undefined,
): Record<string, string[]> | undefined {
    if (!errors) return undefined
    const entries = Object.entries(errors).map(([key, messages]) => [toCamelCase(key), messages])
    return Object.fromEntries(entries)
}

export function describeAuthError(error: unknown): AuthErrorView {
    if (isApiError(error)) {
        const fieldErrors = normalizeFieldErrors(error.fieldErrors)
        const known = error.code ? CODE_MESSAGES[error.code] : undefined

        return {
            message:
                known ??
                (error.status === 429
                    ? CODE_MESSAGES['rate_limited']!
                    : error.message || 'Не удалось выполнить запрос. Попробуйте ещё раз.'),
            code: error.code,
            fieldErrors,
        }
    }

    if (error instanceof TypeError) {
        return {
            message: 'Не удалось выполнить запрос.',
        }
    }

    if (error instanceof Error && error.message) {
        return { message: error.message }
    }

    return { message: 'Неизвестная ошибка. Попробуйте ещё раз.' }
}

export { ApiError }
