/*
 * Единый источник истины по путям приложения.
 * Роутер, навигация и любые ссылки берут адреса отсюда, чтобы хардкод
 * вида '/kit' не расходился между страницами и не ломался при переименовании.
 */
export const ROUTES = {
  home: '/',
  kit: '/kit',
  profile: '/profile',
  hooks: '/hooks',
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]

/** Путь для вложенного <Route path>: React Router ждёт его без ведущего слеша */
export function routeSegment(path: RoutePath): string {
  return path.replace(/^\//, '')
}
