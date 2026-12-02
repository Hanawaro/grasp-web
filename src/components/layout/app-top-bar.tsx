import * as React from 'react'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useNetworkStore } from '@/stores/network'

/*
 * UINavigationBar: 44pt, заголовок по центру.
 *
 * Пока идёт проверка связи или обновление данных, на месте заголовка
 * показывается состояние — как в Telegram: «Соединение» (нет сервера,
 * проверяем в фоне), «Обновление» (связь есть, обновляем query).
 * Обычные запросы внутри страниц на этот индикатор не влияют.
 *
 * Смена текста — кроссфейд с масштабом: старый уходит в центр,
 * уменьшаясь и растворяясь, новый приходит из центра, увеличиваясь.
 *
 * Фон панели — сплошной цвет страницы (без backdrop-filter): в iOS 26
 * web app с прозрачной шапкой система размывает верхнюю кромку.
 */

interface View {
  key: string
  label: string
}

/** Сколько держим уходящий слой после окончания анимации (220 мс + запас) */
const LEAVE_CLEANUP_MS = 340

export function AppTopBar({ title, backTo }: { title: string; backTo?: string }) {
  const status = useNetworkStore((s) => s.status)
  const [elevated, setElevated] = React.useState(false)
  const navigate = useNavigate()

  /*
   * Кнопка «назад» сначала проигрывает анимацию исчезновения, и только
   * потом меняется экран.
   */
  const [backLeaving, setBackLeaving] = React.useState(false)
  const backTimer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(backTimer.current), [])

  const onBackClick = (event: React.MouseEvent<HTMLAnchorElement>): void => {
    if (!backTo || backLeaving) return
    event.preventDefault()
    setBackLeaving(true)
    backTimer.current = window.setTimeout(() => {
      navigate(backTo)
      setBackLeaving(false)
    }, 150)
  }

  React.useEffect(() => {
    const onScroll = () => setElevated(window.scrollY > 2)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const busy = status !== 'online'
  const view: View = busy
    ? {
        key: status === 'updating' ? 'status-updating' : 'status-connecting',
        label: status === 'updating' ? 'Обновление' : 'Соединение',
      }
    : { key: 'title', label: title }

  /*
   * Уходящий кадр держим, пока играет анимация исчезновения.
   * Состояние выводим во время рендера, чтобы не было каскадного setState
   * из эффекта; таймер очистки — в эффекте.
   */
  const [display, setDisplay] = React.useState<{ current: View; leaving: View | null }>({
    current: view,
    leaving: null,
  })

  if (display.current.key !== view.key || display.current.label !== view.label) {
    setDisplay({ current: view, leaving: display.current })
  }

  React.useEffect(() => {
    if (!display.leaving) return
    const timer = window.setTimeout(() => {
      setDisplay((state) => (state.leaving ? { ...state, leaving: null } : state))
    }, LEAVE_CLEANUP_MS)
    return () => window.clearTimeout(timer)
  }, [display.leaving])

  return (
    <header
      className={cn(
        'sticky top-0 z-30 w-full border-b bg-background transition-[border-color] duration-300 ease-out',
        /* На десктопе шапка выровнена по надписи Grasp в сайдбаре, на iPhone — safe-area */
        'pt-[env(safe-area-inset-top)] md:pt-[calc(env(safe-area-inset-top)+0.625rem)]',
        elevated ? 'border-separator/70' : 'border-transparent',
      )}
    >
      <div className="relative flex h-11 w-full items-center justify-center px-14">
        {backTo && (
          <Link
            to={backTo}
            onClick={onBackClick}
            aria-label="Назад"
            className={cn(
              /* top без translate: transform занят анимацией появления */
              'absolute left-3 top-[calc(50%-19px)] z-10 flex h-[38px] w-[38px] items-center justify-center rounded-full',
              backLeaving
                ? 'animate-back-out pointer-events-none'
                : 'animate-back-in',
              /* Масштаб всегда от центра кнопки — и появление, и уход */
              'origin-center bg-fill text-foreground/85',
              'transition-[transform,background-color] duration-150 ease-[var(--ease-apple)]',
              'hover:bg-fill-secondary active:scale-95',
              /* На iPad кнопка — капсула с подписью у самой боковой панели;
                 отступ слева равен просвету над кнопкой */
              'md:left-[13px] md:w-auto md:gap-1 md:pl-2 md:pr-3',
            )}
          >
            {/* Шеврон чуть левее геометрического центра — оптическая поправка */}
            <ChevronLeft
              className="relative left-[-1px] h-[22px] w-[22px] md:h-[21px] md:w-[21px]"
              strokeWidth={2.3}
              aria-hidden
            />
            <span className="hidden text-[15px] font-medium leading-none md:inline">Назад</span>
          </Link>
        )}
        <h1
          aria-live="polite"
          className="relative flex h-full min-w-0 items-center justify-center text-[17px] font-semibold leading-none tracking-[-0.01em]"
        >
          {display.leaving && (
            <span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              {/* Уходящий шире нового, поэтому не обрезается по ширине */}
              {/* Ключ включает текст: при смене вкладки key остаётся 'title',
                  и без этого React переиспользовал DOM-узел без анимации */}
              <span
                key={`out-${display.leaving.key}-${display.leaving.label}`}
                className="flex animate-title-out items-center gap-1.5 whitespace-nowrap"
              >
                {renderContent(display.leaving, false)}
              </span>
            </span>
          )}
          <span
            key={`in-${display.current.key}-${display.current.label}`}
            className={cn(
              'flex min-w-0 items-center gap-1.5',
              display.leaving ? 'animate-title-in-delayed' : 'animate-title-in',
            )}
          >
            {renderContent(display.current, true)}
          </span>
        </h1>
      </div>
    </header>
  )
}

function renderContent(item: View, clamp: boolean): React.ReactNode {
  return (
    <>
      {item.key !== 'title' && (
        <Loader2
          /* top-[1px] — оптическая поправка: у дуги разрыв сверху-справа,
             из-за него геометрический центр кажется выше центра строки */
          className="relative top-[0px] h-[22px] w-[22px] shrink-0 animate-spin text-primary"
          strokeWidth={1.75}
          aria-hidden
        />
      )}
      <span className={clamp ? 'truncate' : 'whitespace-nowrap'}>{item.label}</span>
    </>
  )
}
