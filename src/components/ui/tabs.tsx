import * as React from 'react'
import * as RadixTabs from '@radix-ui/react-tabs'
import { cn } from '@/lib/utils'

/*
 * Tabs на Radix: полноценная клавиатурная навигация (роуминг вкладками —
 * стрелками), role tablist/tab/tabpanel, focus-management.
 *
 * Активный сегмент — «бегунок», который плавно переезжает между вкладками
 * (как сегментный контрол в iOS): позиция и ширина измеряются у активного
 * триггера, поэтому контрол одинаково работает при любой ширине контента.
 */

const Tabs = RadixTabs.Root

interface Indicator {
  x: number
  width: number
  ready: boolean
}

const TabsList = React.forwardRef<
  React.ElementRef<typeof RadixTabs.List>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.List>
>(({ className, children, ...props }, ref) => {
  const listRef = React.useRef<HTMLDivElement>(null)
  const [indicator, setIndicator] = React.useState<Indicator>({ x: 0, width: 0, ready: false })

  React.useImperativeHandle(ref, () => listRef.current as HTMLDivElement)

  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return

    const measure = () => {
      const active = list.querySelector<HTMLElement>('[data-state="active"]')
      if (!active) return
      const listRect = list.getBoundingClientRect()
      const activeRect = active.getBoundingClientRect()
      setIndicator({ x: activeRect.left - listRect.left, width: activeRect.width, ready: true })
    }

    measure()

    // Radix переключает data-state на триггерах — ловим это мутацией атрибутов
    const mo = new MutationObserver(measure)
    mo.observe(list, { attributes: true, subtree: true, attributeFilter: ['data-state'] })

    const ro = new ResizeObserver(measure)
    ro.observe(list)

    return () => {
      mo.disconnect()
      ro.disconnect()
    }
  }, [])

  return (
    <RadixTabs.List
      ref={listRef}
      className={cn(
        'relative inline-flex items-center justify-center rounded-lg bg-fill-tertiary p-1 text-label-secondary',
        'w-full sm:w-auto sm:inline-flex',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-y-1 left-0 rounded-md bg-card shadow-sm',
          'transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
          indicator.ready ? 'opacity-100' : 'opacity-0',
        )}
        style={{ transform: `translateX(${indicator.x}px)`, width: indicator.width }}
      />
      {children}
    </RadixTabs.List>
  )
})
TabsList.displayName = 'TabsList'

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof RadixTabs.Trigger>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.Trigger>
>(({ className, ...props }, ref) => (
  <RadixTabs.Trigger
    ref={ref}
    className={cn(
      'relative z-10 inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-[13px] font-medium',
      'transition-colors duration-200 ease-out',
      'focus-visible:outline-none',
      'disabled:pointer-events-none disabled:opacity-40',
      'data-[state=active]:text-foreground data-[state=inactive]:text-label-secondary',
      className,
    )}
    {...props}
  />
))
TabsTrigger.displayName = 'TabsTrigger'

const TabsContent = React.forwardRef<
  React.ElementRef<typeof RadixTabs.Content>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.Content>
>(({ className, ...props }, ref) => (
  <RadixTabs.Content
    ref={ref}
    className={cn('mt-4 focus-visible:outline-none animate-fade-in', className)}
    {...props}
  />
))
TabsContent.displayName = 'TabsContent'

export { Tabs, TabsList, TabsTrigger, TabsContent }
