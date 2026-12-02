import * as React from 'react'
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CSS } from '@dnd-kit/utilities'
import { BookOpen, LayoutDashboard, ListChecks, Star, Target, Wallet } from 'lucide-react'
import { cn } from '@/lib/utils'
import { onAppsOrderChanged } from '@/realtime/sync'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { appsApi } from './api'

/*
 * Экран приложений в духе домашнего экрана iOS: цветные карточки-плитки.
 * Порядок меняется перетаскиванием и хранится на сервере в настройках
 * пользователя (app.user_preferences), поэтому переезжает между
 * устройствами; localStorage — офлайн-копия на случай отсутствия сети.
 * Тап по карточке пока показывает заглушку — разделы ещё не реализованы.
 */

interface AppDefinition {
  id: string
  label: string
  /** Короткое описание раздела — заполняет карточку */
  subtitle: string
  icon: typeof Target
  /** Градиент иконки, как у системных приложений */
  gradient: string
}

const APPS: AppDefinition[] = [
  {
    id: 'goals',
    label: 'Цели',
    subtitle: 'Что делать сейчас и прогноз',
    icon: Target,
    gradient: 'linear-gradient(160deg, #34c759, #249a42)',
  },
  {
    id: 'reminders',
    label: 'Напоминания',
    subtitle: 'Интервалы, сдвиги и беклог',
    icon: ListChecks,
    gradient: 'linear-gradient(160deg, #ff7a7a, #f04a52)',
  },
  {
    id: 'finance',
    label: 'Финансы',
    subtitle: 'Кошельки, переводы, статистика',
    icon: Wallet,
    gradient: 'linear-gradient(160deg, #3ad9d0, #12b0c4)',
  },
  {
    id: 'boards',
    label: 'Доски',
    subtitle: 'Канбан, беклог и статистика',
    icon: LayoutDashboard,
    gradient: 'linear-gradient(160deg, #b475ff, #7a5cf0)',
  },
  {
    id: 'grades',
    label: 'Оценки',
    subtitle: 'Ежедневные метрики и настройки',
    icon: Star,
    gradient: 'linear-gradient(160deg, #ffb84d, #ff9a0a)',
  },
  {
    id: 'diary',
    label: 'Дневник',
    subtitle: 'Записи по дням',
    icon: BookOpen,
    gradient: 'linear-gradient(160deg, #4f86ff, #3257e8)',
  },
]

const ORDER_KEY = 'grasp-apps-order'

/** Приводит любой список к каталогу: отбрасывает неизвестное, новое дописывает в конец. */
function normalizeOrder(stored: unknown): string[] {
  const known = APPS.map((app) => app.id)
  if (!Array.isArray(stored)) return known

  const valid = stored.filter((id): id is string => typeof id === 'string' && known.includes(id))
  return [...valid, ...known.filter((id) => !valid.includes(id))]
}

function readOrder(): string[] {
  try {
    return normalizeOrder(JSON.parse(window.localStorage.getItem(ORDER_KEY) ?? 'null'))
  } catch {
    /* localStorage недоступен или порядок битый — берём исходный */
    return normalizeOrder(null)
  }
}

export function AppsPage() {
  const [localOrder, setLocalOrder] = React.useState<string[]>(readOrder)
  /* Пользователь уже переставил карточки — серверный ответ больше не перекрывает */
  const [reordered, setReordered] = React.useState(false)
  /* Клик после перетаскивания не должен считаться тапом по карточке */
  const lastDragEnd = React.useRef(0)
  const toast = useToastStore((s) => s.push)
  const userId = useAuthStore((s) => s.user?.id ?? 'anonymous')

  /*
   * Порядок хранится на сервере: при заходе подтягиваем его и показываем
   * поверх локальной копии. Пустой ответ означает «пользователь ещё не менял
   * порядок» — тогда остаётся локальный.
   */
  const serverOrder = useQuery({
    queryKey: ['preferences', userId, 'apps-order'],
    queryFn: appsApi.getOrder,
    staleTime: 5 * 60_000,
    retry: false,
  })

  const fromServer =
    serverOrder.data && serverOrder.data.length > 0 ? normalizeOrder(serverOrder.data) : null
  const order = reordered ? localOrder : (fromServer ?? localOrder)

  const queryClient = useQueryClient()

  /* Порядок поменяли в другой сессии (телефон/планшет) — применяем сразу */
  React.useEffect(() => {
    return onAppsOrderChanged((next) => {
      const normalized = normalizeOrder(next)
      queryClient.setQueryData(['preferences', userId, 'apps-order'], next)
      setLocalOrder(normalized)
      setReordered(true)
    })
  }, [queryClient, userId])

  /*
   * Мышь тянет сразу (с порогом 4 px), палец — после короткого удержания,
   * иначе обычный свайп по экрану начинал бы перетаскивание.
   */
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 10 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  React.useEffect(() => {
    try {
      window.localStorage.setItem(ORDER_KEY, JSON.stringify(order))
    } catch {
      /* приватный режим — порядок проживёт до перезагрузки */
    }
  }, [order])

  const byId = React.useMemo(
    () => new Map(APPS.map((app) => [app.id, app] as const)),
    [],
  )

  const onDragEnd = (event: DragEndEvent): void => {
    lastDragEnd.current = Date.now()
    const { active, over } = event
    if (!over || active.id === over.id) return

    const from = order.indexOf(String(active.id))
    const to = order.indexOf(String(over.id))
    if (from < 0 || to < 0) return

    const next = arrayMove(order, from, to)
    setLocalOrder(next)
    setReordered(true)

    /* Сервер — источник правды между устройствами; при обрыве остаётся localStorage */
    void appsApi.saveOrder(next).catch(() => undefined)
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-12 pt-5 md:max-w-3xl md:pt-8">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={order} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-4">
            {order.map((id) => {
              const app = byId.get(id)
              if (!app) return null
              return (
                <AppTile
                  key={id}
                  app={app}
                  onOpen={() => {
                    if (Date.now() - lastDragEnd.current < 250) return
                    toast({
                      title: `«${app.label}»`,
                      description: 'Раздел в разработке.',
                      variant: 'info',
                    })
                  }}
                />
              )
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}

function AppTile({ app, onOpen }: { app: AppDefinition; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: app.id,
  })
  const Icon = app.icon

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      onClick={onOpen}
      className={cn(
        'group cursor-grab touch-manipulation select-none outline-none [-webkit-touch-callout:none]',
        'focus-visible:rounded-[14px] focus-visible:ring-2 focus-visible:ring-primary',
        isDragging && 'z-10 cursor-grabbing',
      )}
    >
      <div
        style={{ backgroundImage: app.gradient }}
        className={cn(
          'relative flex aspect-[1.08] flex-col justify-between overflow-hidden rounded-[16px] p-3.5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),var(--g-shadow-sm)] transition-transform duration-[120ms] md:aspect-[1.22] md:rounded-[18px] md:p-4',
          isDragging
            ? 'scale-105 shadow-[var(--g-shadow-lg)]'
            : 'group-active:scale-[0.97]',
        )}
      >
        <Icon
          className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 text-white/10 md:h-32 md:w-32"
          strokeWidth={1.2}
          aria-hidden
        />
        <span className="relative flex h-7 w-7 items-center justify-center rounded-[8px] bg-white/25 md:h-8 md:w-8 md:rounded-[9px]">
          <Icon className="h-4 w-4 md:h-[18px] md:w-[18px]" strokeWidth={2} aria-hidden />
        </span>
        <span className="relative flex flex-col gap-1">
          <span className="line-clamp-2 text-[17px] font-semibold leading-[1.1] md:text-[19px]">
            {app.label}
          </span>
          <span className="line-clamp-2 text-[12px] font-medium leading-snug text-white/80 md:text-[13px]">
            {app.subtitle}
          </span>
        </span>
      </div>
    </div>
  )
}
