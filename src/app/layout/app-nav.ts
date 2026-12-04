import { Boxes, LayoutGrid, Settings } from 'lucide-react'
import { ROUTES } from '@/app/router/routes'

/*
 * Разделы приложения — один список для сайдбара (iPad/десктоп)
 * и нижнего tabbar (iPhone), чтобы названия и порядок не расходились.
 * Иконки монохромные: в iOS выбранный пункт подсвечивается цветом
 * символа, а не плашкой под ним.
 */
export const NAV_ITEMS = [
    { to: ROUTES.widgets, label: 'Виджеты', icon: LayoutGrid },
    { to: ROUTES.apps, label: 'Приложения', icon: Boxes },
    { to: ROUTES.settings, label: 'Настройки', icon: Settings },
] as const

/** Заголовок экрана для навигационной панели по текущему пути. */
export function sectionTitle(pathname: string): string {
    const item = NAV_ITEMS.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
    return item?.label ?? ''
}
