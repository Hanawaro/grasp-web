/**
 * Типизированная конфигурация приложения.
 * Все опции читаются из `import.meta.env` (env без префикса приватных не
 * попадают в бандл). Дефолты заданы здесь, чтобы проект собирался без файла
 * .env. Любые поведенческие флаги и адреса идут только через этот модуль,
 * без хардкода в компонентах.
 */

const bool = (v: string | undefined, fallback: boolean): boolean => {
  if (v === undefined) return fallback
  return v === 'true' || v === '1'
}

const env = import.meta.env

export const appConfig = {
  /** Название продукта/бренда */
  appName: env.VITE_APP_NAME ?? 'Grasp UI',

  /** Базовый адрес API. Для демонстрации server state используется фиктивный. */
  apiBaseUrl:
    (env.VITE_API_BASE_URL as string | undefined) ?? 'https://jsonplaceholder.typicode.com',

  /** Показывать ли «живой» server-state-пример с TanStack Query */
  enableServerState: bool(env.VITE_ENABLE_SERVER_STATE, true),

  /** Режим разработки: показывать dev-только блоки (env, сеть) */
  isDev: env.DEV,

  /** Тайминги анимаций продакшн-превью */
  motion: {
    reduced: bool(env.VITE_REDUCED_MOTION, false),
  },
} as const

export type AppConfig = typeof appConfig
