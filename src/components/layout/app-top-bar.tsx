import * as React from 'react'
import { cn } from '@/lib/utils'

/*
 * UINavigationBar: заголовок по центру, 44pt высоты.
 *
 * Фон панели — сплошной цвет страницы (без backdrop-filter): в iOS 26
 * web app с прозрачной шапкой система размывает верхнюю кромку, и
 * заголовок выглядел заблюренным до первого репейнта. Одинаковый с
 * фоном цвет визуально не выделяет панель, а hairline появляется
 * только когда страница прокручена, как в UIKit scroll edge.
 */
export function AppTopBar({ title }: { title: string }) {
  const [elevated, setElevated] = React.useState(false)

  React.useEffect(() => {
    const onScroll = () => setElevated(window.scrollY > 2)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-30 w-full border-b bg-background transition-[border-color] duration-300 ease-out',
        elevated ? 'border-separator/70' : 'border-transparent',
      )}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex h-11 w-full max-w-5xl items-center justify-center px-14">
        <h1 className="truncate text-[17px] font-semibold tracking-[-0.01em]">{title}</h1>
      </div>
    </header>
  )
}
