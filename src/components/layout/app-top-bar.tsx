import * as React from 'react'
import { Loader2 } from 'lucide-react'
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

export function AppTopBar({ title }: { title: string }) {
  const status = useNetworkStore((s) => s.status)
  const [elevated, setElevated] = React.useState(false)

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
        elevated ? 'border-separator/70' : 'border-transparent',
      )}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex h-11 w-full max-w-5xl items-center justify-center px-14">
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
