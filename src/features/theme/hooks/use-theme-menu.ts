import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent,
} from 'react'
import { THEME_OPTIONS } from '../models/theme-options'
import { useTheme } from '../theme-store'

const LONG_PRESS_MS = 320
const CLOSE_ANIMATION_MS = 280

export interface ThemeAnchor {
    top: number
    right: number
}

export interface ThemeRunner {
    x: number
    y: number
    width: number
    height: number
}

export function useThemeMenu() {
    const { preference, setPreference } = useTheme()
    const [open, setOpen] = useState(false)
    const [closing, setClosing] = useState(false)
    const [returning, setReturning] = useState(false)
    const [anchor, setAnchor] = useState<ThemeAnchor | null>(null)
    const [runner, setRunner] = useState<ThemeRunner | null>(null)
    const [active, setActive] = useState(false)
    const [instant, setInstant] = useState(true)

    const rootRef = useRef<HTMLDivElement>(null)
    const menuRef = useRef<HTMLDivElement>(null)
    const dragging = useRef(false)
    const pressTimer = useRef<number | null>(null)
    const pressOrigin = useRef({ x: 0, y: 0 })
    const longPressed = useRef(false)
    const suppressClick = useRef(false)
    const movedAfterOpen = useRef(false)
    const closingRef = useRef(false)

    const clearPress = useCallback(() => {
        if (pressTimer.current !== null) {
            window.clearTimeout(pressTimer.current)
            pressTimer.current = null
        }
    }, [])

    const close = useCallback(() => {
        if (closingRef.current) return
        closingRef.current = true
        setClosing(true)
        setActive(false)
        setReturning(true)
        window.setTimeout(() => {
            closingRef.current = false
            setOpen(false)
            setClosing(false)
        }, CLOSE_ANIMATION_MS)
    }, [])

    const openMenu = useCallback(() => {
        const rect = rootRef.current?.getBoundingClientRect()
        if (!rect) return
        setAnchor({ top: rect.top, right: window.innerWidth - rect.right })
        setReturning(false)
        setClosing(false)
        setRunner(null)
        setActive(false)
        setInstant(true)
        setOpen(true)
    }, [])

    const indexAt = useCallback((x: number, y: number): number | null => {
        const el = document.elementFromPoint(x, y)
        const item = el?.closest<HTMLElement>('[data-menu-item]')
        if (!item || !menuRef.current?.contains(item)) return null
        const index = Number(item.dataset.menuItem)
        return Number.isInteger(index) ? index : null
    }, [])

    const select = useCallback(
        (index: number) => {
            const option = THEME_OPTIONS[index]
            if (!option) return
            setPreference(option.value)
            close()
        },
        [close, setPreference],
    )

    useEffect(() => {
        if (!open) return
        const prevent = (event: Event) => {
            if (event.cancelable) event.preventDefault()
        }
        document.addEventListener('touchmove', prevent, { passive: false })
        document.addEventListener('wheel', prevent, { passive: false })
        return () => {
            document.removeEventListener('touchmove', prevent)
            document.removeEventListener('wheel', prevent)
        }
    }, [open])

    useEffect(() => {
        if (!open) return
        const inside = (target: Node | null) =>
            Boolean(
                (target && rootRef.current?.contains(target)) ||
                (target && menuRef.current?.contains(target)),
            )
        const onPointer = (event: PointerEvent) => {
            if (!inside(event.target as Node)) close()
        }
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') close()
        }
        const onMove = () => {
            const rect = rootRef.current?.getBoundingClientRect()
            if (rect) setAnchor({ top: rect.top, right: window.innerWidth - rect.right })
        }
        document.addEventListener('pointerdown', onPointer)
        document.addEventListener('keydown', onKey)
        window.addEventListener('scroll', onMove, true)
        window.addEventListener('resize', onMove)
        return () => {
            document.removeEventListener('pointerdown', onPointer)
            document.removeEventListener('keydown', onKey)
            window.removeEventListener('scroll', onMove, true)
            window.removeEventListener('resize', onMove)
        }
    }, [open, close])

    const activate = useCallback(
        (index: number | null) => {
            const menu = menuRef.current
            if (index === null || !menu) {
                setActive(false)
                return
            }
            const item = menu.querySelector<HTMLElement>(`[data-menu-item="${index}"]`)
            if (!item) return
            setInstant(runner === null)
            setRunner({
                x: item.offsetLeft,
                y: item.offsetTop,
                width: item.offsetWidth,
                height: item.offsetHeight,
            })
            setActive(true)
        },
        [runner],
    )

    const current = THEME_OPTIONS.find((option) => option.value === preference) ?? {
        value: 'system',
        label: 'Системная',
    }

    let buttonStateClass = ''
    if (closing) buttonStateClass = 'pointer-events-none animate-appear-in'
    else if (open) buttonStateClass = 'pointer-events-none animate-back-out'
    else if (returning) buttonStateClass = 'animate-appear-in'

    const attachRoot = useCallback((node: HTMLDivElement | null) => {
        rootRef.current = node
    }, [])

    const attachMenu = useCallback((node: HTMLDivElement | null) => {
        menuRef.current = node
    }, [])

    const onButtonPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
        if (open) return
        if (event.pointerType === 'mouse' && event.button !== 0) return
        pressOrigin.current = { x: event.clientX, y: event.clientY }
        longPressed.current = false
        try {
            event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
            /* синтетические события без активного указателя */
        }
        pressTimer.current = window.setTimeout(() => {
            pressTimer.current = null
            longPressed.current = true
            movedAfterOpen.current = false
            openMenu()
        }, LONG_PRESS_MS)
    }

    const onButtonPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
        if (pressTimer.current !== null) {
            const dx = event.clientX - pressOrigin.current.x
            const dy = event.clientY - pressOrigin.current.y
            if (Math.hypot(dx, dy) > 10) clearPress()
        }
        if (longPressed.current) {
            movedAfterOpen.current = true
            activate(indexAt(event.clientX, event.clientY))
        }
    }

    const onButtonPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
        clearPress()
        if (!longPressed.current) return
        longPressed.current = false
        suppressClick.current = true
        window.setTimeout(() => {
            suppressClick.current = false
        }, 350)
        const index = indexAt(event.clientX, event.clientY)
        if (movedAfterOpen.current && index !== null) select(index)
        else close()
    }

    const onButtonClick = () => {
        if (suppressClick.current) {
            suppressClick.current = false
            return
        }
        if (open) close()
        else openMenu()
    }

    const onMenuPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return
        dragging.current = true
        movedAfterOpen.current = true
        try {
            event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
            /* синтетические события без активного указателя */
        }
        activate(indexAt(event.clientX, event.clientY))
    }

    const onMenuPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const index = indexAt(event.clientX, event.clientY)
        if (dragging.current || event.pointerType === 'mouse') activate(index)
    }

    const onMenuPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!dragging.current) return
        dragging.current = false
        const index = indexAt(event.clientX, event.clientY)
        if (index !== null) select(index)
        else close()
    }

    return {
        preference,
        current,
        open,
        closing,
        anchor,
        runner,
        active,
        instant,
        buttonStateClass,
        attachRoot,
        attachMenu,
        select,
        triggerHandlers: {
            onClick: onButtonClick,
            onPointerDown: onButtonPointerDown,
            onPointerMove: onButtonPointerMove,
            onPointerUp: onButtonPointerUp,
            onPointerCancel: clearPress,
            onAnimationEnd: () => setReturning(false),
        },
        menuHandlers: {
            onPointerDown: onMenuPointerDown,
            onPointerMove: onMenuPointerMove,
            onPointerUp: onMenuPointerUp,
            onPointerCancel: () => {
                dragging.current = false
                setActive(false)
            },
            onPointerLeave: () => {
                if (!dragging.current) setActive(false)
            },
        },
    }
}
