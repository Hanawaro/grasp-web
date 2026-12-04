import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/app/layout/app-shell'
import { RequireAuth } from '@/app/router/guards/require-auth'
import { GuestOnly } from '@/app/router/guards/guest-only'
import { LoginPage } from '@/pages/auth/login/login'
import { RegisterPage } from '@/pages/auth/register/register'
import { WidgetsPage } from '@/pages/tabs/widgets/widgets'
import { AppsPage } from '@/pages/tabs/apps/apps'
import { AppSectionPage } from '@/pages/apps/app-section/app-section'
import { SettingsPage } from '@/pages/tabs/settings/settings'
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
