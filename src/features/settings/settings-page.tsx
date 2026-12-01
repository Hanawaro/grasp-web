import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui'
import { ROUTES } from '@/router/routes'
import { useAuthStore } from '@/stores/auth'
import { useTheme, type Theme } from '@/stores/theme'
import { signOut } from '@/features/auth/session'

/*
 * Настройки в стиле iOS: группированные секции, строки без рамок.
 * Тема и данные аккаунта живут здесь, а не в шапке — поэтому в верхней
 * панели остаётся только заголовок раздела.
 */
export function SettingsPage() {
  const { theme, toggle } = useTheme()
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const [busy, setBusy] = React.useState(false)

  const onSignOut = async () => {
    setBusy(true)
    try {
      await signOut()
      navigate(ROUTES.login, { replace: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-2 md:pt-5">
      <section className="mb-7">
        <h2 className="mb-2 px-4 text-[13px] font-normal text-label-secondary">Оформление</h2>
        <div className="list-surface">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-body">Тема</span>
            <Tabs
              value={theme}
              onValueChange={(value) => toggle(value as Theme)}
              className="w-[188px] shrink-0"
            >
              <TabsList className="w-full">
                <TabsTrigger value="light">Светлая</TabsTrigger>
                <TabsTrigger value="dark">Тёмная</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-2 px-4 text-[13px] font-normal text-label-secondary">Аккаунт</h2>
        <div className="list-surface">
          <div className="list-row px-4 py-2.5">
            <div className="text-[13px] text-label-secondary">Эл. почта</div>
            <div className="truncate text-body">{user?.email ?? '—'}</div>
          </div>
          <div className="list-row px-4 py-2.5">
            <div className="text-[13px] text-label-secondary">Роли</div>
            <div className="text-body">{user?.roles.length ? user.roles.join(', ') : '—'}</div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onSignOut()}
            className="flex w-full items-center gap-2 px-4 py-3 text-left text-body text-system-red transition-colors hover:bg-fill-quaternary active:bg-fill-quaternary disabled:opacity-50"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden />
            {busy ? 'Выходим…' : 'Выйти из аккаунта'}
          </button>
        </div>
      </section>
    </div>
  )
}
