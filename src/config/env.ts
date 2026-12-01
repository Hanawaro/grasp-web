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
   * Базовый адрес backend API (Grasp.Api). Пустая строка — тот же origin:
   * в dev запросы к /api проксируются на :5169 (см. vite.config.ts),
   * в проде SPA и API обычно отдаёт один reverse-proxy.
   */
  apiBaseUrl: (env.VITE_API_BASE_URL as string | undefined) ?? '',
} as const

export type AppConfig = typeof appConfig
