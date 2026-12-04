/*
 * Единый источник истины по путям приложения.
 * Роутер, навигация и любые ссылки берут адреса отсюда, чтобы хардкод
 * вида '/widgets' не расходился между страницами и не ломался при
 * переименовании.
 */
export const ROUTES = {
    login: '/login',
    register: '/register',
    widgets: '/widgets',
    apps: '/apps',
    settings: '/settings',
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]

/** Куда попадает авторизованный пользователь после входа */
export const HOME_ROUTE = ROUTES.widgets

/** Путь для вложенного <Route path>: React Router ждёт его без ведущего слеша */
export function routeSegment(path: RoutePath): string {
    return path.replace(/^\//, '')
}
