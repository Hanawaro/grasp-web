import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/*
 * Общий каркас экранов авторизации: крупная иконка приложения, заголовок
 * и поля прямо на фоне — как экран входа Apple Account. Все auth-страницы
 * делят эту вёрстку, чтобы визуально не расходиться.
 */

interface AuthLayoutProps {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

/** Сколько оставить над клавиатурой, когда поле под неё уехало */
const FOCUS_SAFE_OFFSET = 16

/**
 * iOS поднимает сфокусированное поле только если странице есть куда
 * прокрутиться. Первый тап часто приходится на момент, когда клавиатура
 * ещё выезжает: Safari считает позицию по старому visual viewport, прокрутка
 * упирается в конец документа, и поле остаётся под клавиатурой. Второй тап
 * срабатывает, потому что страница уже сдвинута.
 *
 * Поэтому: (1) в разметке есть запас по высоте под клавиатуру, (2) после
 * фокуса и изменения visual viewport проверяем, не перекрыто ли поле,
 * и при необходимости центрируем его сами.
 */
function useKeepFocusVisible(): void {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return

    let frame = 0
    const reveal = (): void => {
      const el = document.activeElement
      if (!(el instanceof HTMLElement) || !el.matches('input, textarea, select')) return
      const rect = el.getBoundingClientRect()
      if (rect.bottom > viewport.height - FOCUS_SAFE_OFFSET) {
        el.scrollIntoView({ block: 'center' })
      }
    }

    const schedule = (): void => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => requestAnimationFrame(reveal))
    }

    /* Клавиатура выезжает ~300 мс, панель автозаполнения добавляется позже */
    const timers = new Set<number>()
    const onFocusIn = (): void => {
      for (const delay of [320, 700]) {
        const id = window.setTimeout(() => {
          timers.delete(id)
          reveal()
        }, delay)
        timers.add(id)
      }
    }

    viewport.addEventListener('resize', schedule)
    document.addEventListener('focusin', onFocusIn)

    return () => {
      cancelAnimationFrame(frame)
      timers.forEach((id) => clearTimeout(id))
      viewport.removeEventListener('resize', schedule)
      document.removeEventListener('focusin', onFocusIn)
    }
  }, [])
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  useKeepFocusVisible()

  return (
    <>
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
        <div className="mb-7 flex flex-col items-center text-center">
          <span className="mb-4 flex h-[68px] w-[68px] items-center justify-center rounded-[20px] bg-primary text-[34px] font-bold leading-none text-primary-foreground shadow-[var(--g-shadow-md)]">
            G
          </span>
          <h1 className="text-title-1 font-bold tracking-tight">{title}</h1>
          {description && <p className="mt-1.5 text-body text-muted-foreground">{description}</p>}
        </div>

        {children}

        {footer && (
          <div className="mt-6 text-center text-footnote text-muted-foreground">{footer}</div>
        )}
      </div>

      {/*
        Запас под клавиатуру: делает документ прокручиваемым, не сдвигая
        саму форму (это отдельный блок после центрированного экрана).
      */}
      <div aria-hidden className="h-[20vh] md:hidden" />
    </>
  )
}

/** Ошибка уровня формы: сервер отклонил запрос целиком. */
export function FormAlert({
  children,
  className,
  actions,
}: {
  children: ReactNode
  className?: string
  actions?: ReactNode
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex gap-2.5 rounded-xl bg-danger/10 p-3 text-footnote text-danger',
        className,
      )}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="space-y-1.5">
        <p>{children}</p>
        {actions}
      </div>
    </div>
  )
}

/** Экран-подтверждение: письмо отправлено, пароль изменён и т.п. */
export function AuthNotice({
  icon: Icon = CheckCircle2,
  tone = 'success',
  title,
  children,
  actions,
}: {
  icon?: LucideIcon
  tone?: 'success' | 'neutral'
  title: string
  children?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center py-2 text-center">
      <span
        className={cn(
          'mb-3 flex h-12 w-12 items-center justify-center rounded-full',
          tone === 'success' ? 'bg-system-green/15 text-success-text' : 'bg-fill text-label-secondary',
        )}
      >
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <h2 className="text-headline text-foreground">{title}</h2>
      {children && <div className="mt-1.5 text-footnote text-muted-foreground">{children}</div>}
      {actions && <div className="mt-5 flex w-full flex-col gap-2">{actions}</div>}
    </div>
  )
}

/** Ссылка внутри карточки: единый стиль для «Забыли пароль?», «Создать аккаунт». */
export function AuthLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-medium text-primary hover:underline">
      {children}
    </Link>
  )
}
