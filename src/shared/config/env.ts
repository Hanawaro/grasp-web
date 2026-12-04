/**
 * Типизированная конфигурация приложения.
 * Все опции читаются из `import.meta.env` (env без префикса приватных не
 * попадают в бандл). Дефолты заданы здесь, чтобы проект собирался без файла
 * .env. Любые адреса и флаги идут только через этот модуль, без хардкода
 * в компонентах.
 */

const env = import.meta.env

export const appConfig = {
    /** Название продукта/бренда */
    appName: env.VITE_APP_NAME ?? 'Grasp',

    /**
     * Базовый адрес backend API (Grasp.Api). В dev по умолчанию бьём напрямую
     * в Kestrel на том же хосте, что и страница, порт 5169: фронт-сервер на :5173
     * ручек API не содержит и прокси между ними нет. VITE_API_BASE_URL
     * переопределяет адрес; пустая строка в prod-сборке — тот же origin
     * (SPA и API отдаёт один reverse-proxy).
     */
    apiBaseUrl: (env.VITE_API_BASE_URL as string | undefined)?.trim() || defaultApiBaseUrl(),
} as const

function defaultApiBaseUrl(): string {
    if (!env.DEV) return ''

    const port = (env.VITE_API_PORT as string | undefined) ?? '5169'
    const host = typeof window === 'undefined' ? 'localhost' : window.location.hostname
    return `${window.location.protocol}//${host}:${port}`
}

export type AppConfig = typeof appConfig
