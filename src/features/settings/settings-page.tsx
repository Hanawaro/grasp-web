import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LogOut, Monitor, Smartphone, Tablet } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui'
import { Skeleton } from '@/components/ui/skeleton'
import { onSessionsChanged } from '@/realtime/sync'
import { ROUTES } from '@/router/routes'
import { useAuthStore } from '@/stores/auth'
import { useTheme, type Theme } from '@/stores/theme'
import { useToastStore } from '@/stores/toast'
import { authApi } from '@/features/auth/api'
import { signOut } from '@/features/auth/session'
import type { UserSession } from '@/features/auth/types'
import { describeDevice, formatLastSeen, type DeviceKind } from './device'

/*
 * Настройки в стиле iOS: группированные секции, строки без рамок.
 * Тема, данные аккаунта и открытые сессии живут здесь, а не в шапке —
 * поэтому в верхней панели остаётся только заголовок раздела.
 */

const DEVICE_ICONS: Record<DeviceKind, typeof Monitor> = {
  phone: Smartphone,
  tablet: Tablet,
  desktop: Monitor,
}

const SESSIONS_KEY = ['auth', 'sessions'] as const

export function SettingsPage() {
  const { theme, toggle } = useTheme()
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const [busy, setBusy] = React.useState(false)
  const queryClient = useQueryClient()
  const pushToast = useToastStore((s) => s.push)

  const onSignOut = async () => {
    setBusy(true)
    try {
      await signOut()
      navigate(ROUTES.login, { replace: true })
    } finally {
      setBusy(false)
    }
  }

  const sessions = useQuery({
    queryKey: SESSIONS_KEY,
    queryFn: authApi.sessions,
    staleTime: 30_000,
    retry: false,
    /* Вход с другого устройства может произойти, пока вкладка была в фоне */
    refetchOnWindowFocus: true,
  })

  const refreshSessions = React.useCallback(
    () => queryClient.invalidateQueries({ queryKey: SESSIONS_KEY }),
    [queryClient],
  )

  /* Список прислал сервер: кто-то вошёл или закрыл сессию на другом устройстве */
  React.useEffect(() => onSessionsChanged(() => void refreshSessions()), [refreshSessions])

  const revokeSession = useMutation({
    mutationFn: (sessionId: string) => authApi.revokeSession(sessionId),
    onSuccess: () => {
      void refreshSessions()
      pushToast({ title: 'Сессия завершена', variant: 'success' })
    },
    onError: () => {
      pushToast({ title: 'Не удалось закрыть сессию', variant: 'danger' })
    },
  })

  const revokeOthers = useMutation({
    mutationFn: () => authApi.revokeOtherSessions(),
    onSuccess: () => {
      void refreshSessions()
      pushToast({ title: 'Остальные сессии закрыты', variant: 'success' })
    },
    onError: () => {
      pushToast({ title: 'Не удалось закрыть сессии', variant: 'danger' })
    },
  })

  /* Текущее устройство — всегда первым, остальные по свежести */
  const list = [...(sessions.data ?? [])].sort((a, b) => {
    if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1
    return new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
  })
  const hasOthers = list.some((session) => !session.isCurrent)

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

      <section className="mb-7">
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

      <section>
        <h2 className="mb-2 px-4 text-[13px] font-normal text-label-secondary">Устройства</h2>
        <div className="list-surface">
          {sessions.isPending && <SessionsSkeleton />}

          {sessions.isError && (
            <div className="list-row flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-[13px] text-label-secondary">Не удалось загрузить устройства</span>
              <button
                type="button"
                onClick={() => void sessions.refetch()}
                className="text-[15px] text-primary"
              >
                Повторить
              </button>
            </div>
          )}

          {list.map((session) => (
            <SessionRow
              key={session.id}
              session={session}
              busy={revokeSession.isPending && revokeSession.variables === session.id}
              onRevoke={() => revokeSession.mutate(session.id)}
            />
          ))}

          {hasOthers && (
            <button
              type="button"
              disabled={revokeOthers.isPending}
              onClick={() => revokeOthers.mutate()}
              className="flex w-full items-center gap-2 px-4 py-3 text-left text-body text-system-red transition-colors hover:bg-fill-quaternary active:bg-fill-quaternary disabled:opacity-50"
            >
              <LogOut className="h-[18px] w-[18px]" aria-hidden />
              {revokeOthers.isPending ? 'Закрываем…' : 'Завершить все другие сессии'}
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

/** Скелетон строк устройств: та же сетка, что у настоящих сессий */
function SessionsSkeleton() {
  return (
    <div aria-hidden="true">
      {[0, 1].map((index) => (
        <div key={index} className="list-row flex items-center gap-3 px-4 py-3">
          <Skeleton className="h-9 w-9 shrink-0 rounded-[10px]" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-3.5 w-14 shrink-0" />
        </div>
      ))}
    </div>
  )
}

function SessionRow({
  session,
  busy,
  onRevoke,
}: {
  session: UserSession
  busy: boolean
  onRevoke: () => void
}) {
  const device = describeDevice(session.userAgent)
  const Icon = DEVICE_ICONS[device.kind]
  const details = [session.ipAddress, formatLastSeen(session.lastActiveAt)]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="list-row flex items-center gap-3 px-4 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-fill-secondary text-label-secondary">
        <Icon className="h-[18px] w-[18px]" aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-body">
            {device.browser} · {device.platform}
          </span>
          {session.isCurrent && (
            <span className="shrink-0 rounded-full bg-primary/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-primary">
              Сейчас
            </span>
          )}
        </div>
        <div className="truncate text-[13px] text-label-secondary">{details}</div>
      </div>

      {!session.isCurrent && (
        <button
          type="button"
          disabled={busy}
          onClick={onRevoke}
          className="shrink-0 text-[15px] text-system-red transition-opacity disabled:opacity-50"
        >
          {busy ? 'Закрываем…' : 'Завершить'}
        </button>
      )}
    </div>
  )
}
