import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Boxes, FlaskConical, LifeBuoy, Settings2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui'
import { ROUTES } from '@/router/routes'

const features = [
  {
    to: ROUTES.kit,
    icon: Boxes,
    title: 'UI Kit',
    desc: 'Полная витрина дизайн-системы: все компоненты, варианты и токены.',
    tint: 'bg-system-blue/12 text-system-blue',
  },
  {
    to: ROUTES.hooks,
    icon: FlaskConical,
    title: 'Custom Hooks',
    desc: 'Демо кастомных хуков и server state через TanStack Query.',
    tint: 'bg-system-green/15 text-success-text',
  },
  {
    to: ROUTES.profile,
    icon: Settings2,
    title: 'Настройки профиля',
    desc: 'Форма с React Hook Form + Zod: валидация, ошибки, доступность.',
    tint: 'bg-system-orange/15 text-warning-text',
  },
] as const

export function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="mb-10"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-2.5 py-1 text-caption-1 font-semibold text-primary-text">
          <LifeBuoy className="h-3.5 w-3.5" aria-hidden /> Дизайн-система · React 19
        </span>
        <h1 className="mt-4 text-large-title font-bold">
          Grasp UI — интерфейс в стиле Apple
        </h1>
        <p className="mt-3 max-w-xl text-body text-label-secondary">
          Демонстрационный SPA: дизайн-система на React + TypeScript + Vite. Страницы, компоненты,
          хуки и паттерны для production-приложений.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={ROUTES.kit}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-body font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary/80"
          >
            Открыть UI Kit <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <a
            href="#разделы"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-fill px-5 text-body font-semibold text-foreground transition-colors hover:bg-fill-secondary active:bg-fill-secondary"
          >
            Как это устроено
          </a>
        </div>
      </motion.section>

      <div id="разделы" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ to, icon: Icon, title, desc, tint }, i) => (
          <motion.div
            key={to}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 + i * 0.06, ease: 'easeOut' }}
          >
            <Link to={to} className="group block h-full">
              <Card className="h-full transition-colors duration-200 hover:bg-fill-quaternary">
                <CardHeader className="pb-2">
                  <span
                    className={`mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{desc}</CardDescription>
                </CardHeader>
                <CardContent className="pb-4">
                  <span className="inline-flex items-center gap-1 text-footnote font-semibold text-primary">
                    Открыть <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-card-border bg-card p-5">
        <h2 className="text-title-3 font-semibold">Схема работы</h2>
        <p className="mt-1 text-footnote text-label-secondary">
          Каждый раздел демонстрирует отдельный паттерн: маршрутизацию с ленивой загрузкой, custom
          hooks для server state, формы с валидацией Zod и дизайн-систему целиком.
        </p>
      </section>    </div>
  )
}
