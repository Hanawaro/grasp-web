import * as React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Moon, Palette, Settings, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/router/routes'
import { useTheme } from '@/stores/theme'

const navItems = [
  { to: ROUTES.home, label: 'История', end: true, icon: LayoutDashboard },
  { to: ROUTES.kit, label: 'UI Kit', end: false, icon: Palette },
  { to: ROUTES.profile, label: 'Настройки', end: false, icon: Settings },
] as const

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return (
    <button
      onClick={() => toggle()}
      aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-label-secondary transition-colors hover:bg-fill-quaternary focus-visible:outline-none active:bg-fill"
    >
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  )
}

function NavItems({ onNavigate, className }: { onNavigate?: () => void; className?: string }) {
  return (
    <nav className={cn('flex items-center gap-1', className)} aria-label="Основная навигация">
      {navItems.map(({ to, label, end, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[15px] font-medium transition-colors',
              'text-label-secondary hover:bg-fill-quaternary hover:text-foreground',
              isActive && 'text-primary',
            )
          }
        >
          <Icon className="h-4 w-4" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AppHeader() {
  const [menuOpen, setMenuOpen] = React.useState(false)

  return (
    <header className="sticky top-0 z-40 w-full border-b border-separator bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-footnote font-bold text-primary-foreground">
            G
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Grasp UI</span>
        </div>

        <NavItems className="hidden md:flex" />

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <button
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-label-secondary transition-colors hover:bg-fill-quaternary md:hidden"
            aria-label="Меню"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? (
              <span className="text-xl leading-none">×</span>
            ) : (
              <span className="text-xl leading-none">☰</span>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-separator bg-background/95 backdrop-blur-xl md:hidden">
          <NavItems
            className="flex-col items-stretch gap-0.5 p-3"
            onNavigate={() => setMenuOpen(false)}
          />
        </div>
      )}
    </header>
  )
}

export function AppFooter() {
  return (
    <footer className="border-t border-separator py-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 text-caption-1 text-label-secondary sm:flex-row">
        <p>Grasp UI — дизайн-система в стиле Apple HIG</p>
        <p>React 19 · TypeScript · Tailwind v4 · Radix · Framer Motion</p>
      </div>
    </footer>
  )
}
