import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { ErrorBoundary } from '@/components/common/error-boundary'
import { PageFallback } from '@/components/common/page-fallback'
import { ROUTES, routeSegment } from './routes'

/*
 * Маршрутизация с lazy-загрузкой: каждый feature-роут грузится отдельным
 * чанком (code splitting). Кит-страница изолирована от главного бандла —
 * ленивый импорт по роуту /kit не тянется на /
 */

// Домашний экран (dashboard) — отдельный чанк
const DashboardPage = lazy(() =>
  import('@/features/dashboard/dashboard-page').then((m) => ({ default: m.DashboardPage })),
)

// Витрина дизайн-системы — самый тяжёлый роут, полностью изолирован
const KitPage = lazy(() => import('@/features/kit/kit-page').then((m) => ({ default: m.KitPage })))

// Настройки профиля — форма RHF + Zod
const ProfilePage = lazy(() =>
  import('@/features/settings/profile/profile-page').then((m) => ({ default: m.ProfilePage })),
)

// Демо custom hooks и server state
const HooksPage = lazy(() =>
  import('@/features/hooks-demo/hooks-page').then((m) => ({ default: m.HooksPage })),
)

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route
          index
          element={
            <ErrorBoundary message="Не удалось загрузить главную страницу">
              <Suspense fallback={<PageFallback />}>
                <DashboardPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path={routeSegment(ROUTES.kit)}
          element={
            <ErrorBoundary message="Не удалось загрузить витрину дизайн-системы">
              <Suspense fallback={<PageFallback rows={10} />}>
                <KitPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path={routeSegment(ROUTES.profile)}
          element={
            <ErrorBoundary message="Не удалось загрузить настройки">
              <Suspense fallback={<PageFallback rows={4} />}>
                <ProfilePage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path={routeSegment(ROUTES.hooks)}
          element={
            <ErrorBoundary message="Не удалось загрузить демо хуков">
              <Suspense fallback={<PageFallback rows={4} />}>
                <HooksPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
      </Route>
    </Routes>
  )
}
