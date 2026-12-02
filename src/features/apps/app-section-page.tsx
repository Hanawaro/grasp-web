import { Navigate, useParams } from 'react-router-dom'
import { UnderConstruction } from '@/components/common/under-construction'
import { ROUTES } from '@/router/routes'
import { findApp } from './catalog'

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
