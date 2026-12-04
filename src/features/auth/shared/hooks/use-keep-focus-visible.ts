import { useEffect } from 'react'

/* Сколько оставить над клавиатурой, когда поле под неё уехало */
const FOCUS_SAFE_OFFSET = 16

/*
 * iOS поднимает сфокусированное поле только если странице есть куда
 * прокрутиться: первый тап приходится на момент, когда клавиатура ещё
 * выезжает, и поле остаётся под ней. Поэтому после фокуса проверяем
 * перекрытие и при необходимости центрируем поле сами.
 */
export function useKeepFocusVisible(): void {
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
