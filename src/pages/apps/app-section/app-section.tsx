import { Navigate, useParams } from 'react-router-dom'
import { UnderConstruction } from '@/shared/ui/under-construction/under-construction'
import { ROUTES } from '@/app/router/routes'
import { findApp } from '@/features/apps/models/app-sections'

/*
 * Страница раздела, открытая с карточки приложения (/apps/:appId).
 * Пока разделы не реализованы, здесь заглушка; заголовок и кнопка «назад»
 * живут в общей шапке (AppShell → AppTopBar).
 */
export function AppSectionPage() {
    const { appId } = useParams<{ appId: string }>()
    const app = findApp(appId)

    if (!app) {
        return <Navigate to={ROUTES.apps} replace />
    }

    return <UnderConstruction title={app.label} />
}
