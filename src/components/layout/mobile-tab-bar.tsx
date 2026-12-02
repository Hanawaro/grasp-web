import * as React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from './app-nav'

/*
 * Нижний tabbar для iPhone в стиле iOS 26: плавающая капсула из Liquid
 * Glass. Выбранный пункт подсвечивается цветом символа и подписи, а под
 * ним плавно переезжает «бегунок» — полупрозрачная плашка, как в UITabBar.
 * Ширина и позиция плашки измеряются у активной ссылки, поэтому она
 * корректно следует за текстом при любой ширине экрана.
 * Отступ снизу компенсирует home-индикатор, но капсула не висит вдвое
 * выше, чем от боковых краёв.
 */
export function MobileTabBar() {
  const { pathname } = useLocation()
  const navRef = React.useRef<HTMLElement>(null)
  const [indicator, setIndicator] = React.useState({ left: 0, width: 0, ready: false })

  React.useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const measure = () => {
      const active = nav.querySelector<HTMLElement>('a[aria-current="page"]')
      if (!active) return
      const navRect = nav.getBoundingClientRect()
      const activeRect = active.getBoundingClientRect()
      // clientLeft — ширина рамки капсулы: absolute-элемент отсчитывается
      // от padding box, поэтому без этой поправки бегунок уезжал на 1px
      // вправо и отступы слева/справа выглядели разными.
      setIndicator({
        left: activeRect.left - navRect.left - nav.clientLeft,
        width: activeRect.width,
        ready: true,
      })
    }

    measure()

    const ro = new ResizeObserver(measure)
    ro.observe(nav)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [pathname])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,calc(env(safe-area-inset-bottom)-0.8rem))] md:hidden">
      <nav
        ref={navRef}
        aria-label="Основная навигация"
        className="glass-strong pointer-events-auto relative mx-auto flex w-full max-w-sm items-stretch rounded-[32px] p-1"
      >
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute top-1 bottom-1 left-0 rounded-[26px] bg-fill',
            'transition-[transform,width,opacity] duration-300 ease-[var(--ease-apple)]',
            indicator.ready ? 'opacity-100' : 'opacity-0',
          )}
          style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }}
        />

        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          /* Вложенные страницы (/apps/goals) оставляют вкладку выбранной */
          const isCurrent = pathname === to || pathname.startsWith(`${to}/`)
          return (
            <NavLink
              key={to}
              to={to}
              className={cn(
                'relative z-10 flex flex-1 cursor-pointer flex-col items-center justify-center gap-[3px] rounded-[24px] px-1 pb-2 pt-1.5',
                'transition-transform duration-200 ease-[var(--ease-apple)] active:scale-[0.94]',
                isCurrent ? 'text-primary' : 'text-label-secondary',
              )}
            >
              <Icon
                className={cn('h-[26px] w-[26px]', isCurrent && 'animate-tab-pop')}
                strokeWidth={1.7}
                aria-hidden
              />
              <span className="text-[10px] font-medium leading-none tracking-[0.005em]">
                {label}
              </span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
