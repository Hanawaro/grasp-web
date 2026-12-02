import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import { AppProviders } from '@/providers/app-providers'
import { ErrorBoundary } from '@/components/common/error-boundary'
import { AppRouter } from '@/router/app-router'
import { ConnectionBridge } from '@/pwa/connection-bridge'
import { useToastStore } from '@/stores/toast'
import { registerServiceWorker } from '@/pwa/register'

const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('Root element #root не найден')

/*
 * Платформа нужна CSS: нативные date/time на Apple смотрятся системно,
 * а на Windows/Android — чужеродно, там мы рисуем свои иконки и прячем
 * нативный индикатор. iPadOS 13+ представляется как MacIntel.
 */
const isApplePlatform = (() => {
  const ua = navigator.userAgent
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = nav.userAgentData?.platform ?? navigator.platform ?? ''
  return /Mac|iPhone|iPad|iPod/.test(platform) || /Mac OS X|iPhone|iPad|iPod/.test(ua)
})()
document.documentElement.dataset.platform = isApplePlatform ? 'apple' : 'other'

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary message="Произошла критическая ошибка. Перезагрузите страницу.">
      <AppProviders>
        <ConnectionBridge />
        <AppRouter />
      </AppProviders>
    </ErrorBoundary>
  </StrictMode>,
)

/*
 * Офлайн-режим: воркер регистрируется только в собранной версии.
 * Новая версия не активируется сама — предлагаем обновиться тостом,
 * чтобы не потерять введённые данные.
 */
registerServiceWorker((activate) => {
  useToastStore.getState().push({
    title: 'Доступно обновление',
    description: 'Перезагрузите, чтобы получить новую версию.',
    variant: 'info',
    duration: 20_000,
    action: { label: 'Обновить', onClick: activate },
  })
})
