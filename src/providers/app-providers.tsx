import * as React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ToastProvider } from '@/components/ui/toast'
import { AuthProvider } from '@/features/auth/auth-provider'
import { RealtimeBridge } from '@/realtime/realtime-bridge'
import { useThemeSync } from '@/stores/theme'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
})

interface AppProvidersProps {
  children: React.ReactNode
}

/**
 * Единая композиция провайдеров (Router, Query, сессия, UI-слои).
 * Один модуль — «скелет» взаимодействия, в который по мере роста
 * добавляются новые провайдеры (i18n и т.п.) без раздувания main.tsx.
 * AuthProvider восстанавливает сессию из localStorage в фоне, не задерживая
 * первый рендер: роутер сразу знает, гость перед нами или пользователь.
 */
export function AppProviders({ children }: AppProvidersProps) {
  useThemeSync()

  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RealtimeBridge />
          <TooltipProvider delayDuration={200}>
            <ToastProvider>{children}</ToastProvider>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  )
}
