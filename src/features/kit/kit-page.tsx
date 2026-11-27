import * as React from 'react'
import { cn } from '@/lib/utils'
import { ActionsSection } from './sections/actions-section'
import { InputsSection } from './sections/inputs-section'
import { FeedbackSection } from './sections/feedback-section'
import { NavigationSection } from './sections/navigation-section'
import { OverlaysSection } from './sections/overlays-section'
import { DataDisplaySection } from './sections/data-display-section'
import { TypographySection } from './sections/typography-section'
import { ColorsSection } from './sections/colors-section'

/*
 * Страница-витрина дизайн-системы. Единый источник правды по компонентам и
 * токенам. Секции сгруппированы, слева (desktop) — sticky навигация с якорями,
 * на мобильных — быстрый горизонтальный скролл ссылок. Роут ленивый,
 * изолирован от главного бандла.
 */

const sections = [
  { id: 'actions', label: 'Actions', component: ActionsSection },
  { id: 'inputs', label: 'Inputs', component: InputsSection },
  { id: 'feedback', label: 'Feedback', component: FeedbackSection },
  { id: 'navigation', label: 'Navigation', component: NavigationSection },
  { id: 'overlays', label: 'Overlays', component: OverlaysSection },
  { id: 'data-display', label: 'Data Display', component: DataDisplaySection },
  { id: 'typography', label: 'Typography', component: TypographySection },
  { id: 'colors', label: 'Colors / Tokens', component: ColorsSection },
] as const

/** Отслеживает активную секцию при скролле (IntersectionObserver). */
function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = React.useState(ids[0] ?? '')
  const ioRef = React.useRef<IntersectionObserver | null>(null)

  React.useEffect(() => {
    ioRef.current = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id)
        }
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) ioRef.current.observe(el)
    }
    return () => ioRef.current?.disconnect()
  }, [ids])

  return active
}

function Sidebar() {
  const active = useActiveSection(sections.map((s) => s.id))
  return (
    <aside className="sticky top-24 hidden h-fit w-56 shrink-0 xl:block">
      <nav className="flex flex-col gap-0.5" aria-label="Разделы витрины">
        <span className="mb-2 px-3 text-caption-2 font-semibold uppercase tracking-wide text-label-secondary">
          Компоненты
        </span>
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={cn(
              'rounded-lg px-3 py-1.5 text-footnote transition-colors',
              'hover:bg-fill-quaternary',
              active === s.id
                ? 'bg-fill-tertiary font-semibold text-foreground'
                : 'text-label-secondary',
            )}
          >
            {s.label}
          </a>
        ))}
      </nav>
    </aside>
  )
}

function MobileNav() {
  return (
    <div className="sticky top-14 z-30 -mx-4 border-b border-separator bg-background/85 py-2 backdrop-blur-xl xl:hidden">
      {/*
        Горизонтальный паддинг живёт внутри скроллера, а не на внешнем блоке:
        иначе чипы обрубались о 16px-отступ и по краям оставался «зазор».
      */}
      <div className="flex gap-1.5 overflow-x-auto px-4 pb-1 scroll-px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="shrink-0 rounded-full bg-fill-tertiary px-3 py-1.5 text-caption-1 font-semibold text-label-secondary transition-colors hover:bg-fill hover:text-foreground"
          >
            {s.label}
          </a>
        ))}
      </div>
    </div>
  )
}

export function KitPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <header className="mb-8 pt-4">
        <h1 className="text-large-title font-bold">UI Kit</h1>
        <p className="mt-2 max-w-2xl text-body text-label-secondary">
          Полная витрина дизайн-системы Grasp UI в стиле Apple HIG: все компоненты во всех
          вариантах, размерах и состояниях, а также дизайн-токены. Переключайте тему в шапке, чтобы
          увидеть обе палитры.
        </p>
      </header>

      <MobileNav />

      <div className="mt-6 flex gap-8">
        <Sidebar />
        <div className="min-w-0 flex-1 space-y-12">
          {sections.map(({ id, component: Component }) => (
            <section key={id} id={id} className="scroll-mt-28 space-y-4">
              <Component />
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
