import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { RequireAuth } from '@/features/auth/require-auth'
import { GuestOnly } from '@/features/auth/guest-only'
import { LoginPage } from '@/features/auth/login-page'
import { RegisterPage } from '@/features/auth/register-page'
import { WidgetsPage } from '@/features/widgets/widgets-page'
import { AppsPage } from '@/features/apps/apps-page'
import { AppSectionPage } from '@/features/apps/app-section-page'
import { SettingsPage } from '@/features/settings/settings-page'
import { HOME_ROUTE, ROUTES, routeSegment } from './routes'

/*
 * Маршрутизация: публичных страниц нет, кроме входа и регистрации.
 * Остальные разделы закрыты RequireAuth и живут внутри AppShell.
 *
 * Страницы импортируются статически намеренно: все они маленькие, а
 * ленивые чанки давали пустой кадр и скелетон при каждом переходе
 * (в том числе между входом и регистрацией) — интерфейс «прыгал».
 */
export function AppRouter() {
  return (
    <Routes>
      {/* Публичные экраны живут вне AppShell: без шапки и tabbar */}
      <Route
        path={routeSegment(ROUTES.login)}
        element={
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        }
      />
      <Route
        path={routeSegment(ROUTES.register)}
        element={
          <GuestOnly>
            <RegisterPage />
          </GuestOnly>
        }
      />

      {/* Приложение доступно только авторизованному пользователю */}
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to={HOME_ROUTE} replace />} />
        <Route path={routeSegment(ROUTES.widgets)} element={<WidgetsPage />} />
        <Route path={routeSegment(ROUTES.apps)} element={<AppsPage />} />
        <Route path={`${routeSegment(ROUTES.apps)}/:appId`} element={<AppSectionPage />} />
        <Route path={routeSegment(ROUTES.settings)} element={<SettingsPage />} />
        <Route path="*" element={<Navigate to={HOME_ROUTE} replace />} />
      </Route>
    </Routes>
  )
}
