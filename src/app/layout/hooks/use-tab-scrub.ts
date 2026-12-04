import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type DragEventHandler,
    type MouseEventHandler,
    type PointerEvent as ReactPointerEvent,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { NAV_ITEMS } from '../app-nav'

const MOVE_TOLERANCE = 8

export interface TabIndicatorState {
    left: number
    width: number
    ready: boolean
}

export function useTabScrub() {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const navRef = useRef<HTMLElement>(null)
    const [indicator, setIndicator] = useState<TabIndicatorState>({
        left: 0,
        width: 0,
        ready: false,
    })
    const [scrubIndex, setScrubIndex] = useState<number | null>(null)
    const [selectionSignal, setSelectionSignal] = useState(0)
    const scrubbing = useRef(false)
    const pressOrigin = useRef({ x: 0, y: 0 })
    const hoverIndex = useRef<number | null>(null)
    const suppressClick = useRef(false)
    const cleanupRef = useRef<(() => void) | null>(null)

    const select = useCallback(
        (index: number) => {
            const next = NAV_ITEMS[index]
            if (!next) return
            setSelectionSignal((value) => value + 1)
            navigate(next.to)
        },
        [navigate],
    )

    const attachNav = useCallback((node: HTMLElement | null) => {
        navRef.current = node
    }, [])

    const indexAt = useCallback((x: number, y: number): number | null => {
        const nav = navRef.current
        if (!nav) return null
        const el = document.elementFromPoint(x, y)
        const item = el?.closest<HTMLElement>('[data-tab-item]')
        if (!item || !nav.contains(item)) return null
        const index = Number(item.dataset.tabIndex)
        return Number.isInteger(index) ? index : null
    }, [])

    const measure = useCallback((index: number | null) => {
        const nav = navRef.current
        if (!nav) return
        const items = nav.querySelectorAll<HTMLElement>('[data-tab-item]')
        const target =
            index === null ? nav.querySelector<HTMLElement>('[aria-current="page"]') : items[index]
        if (!target) return
        /* offsetLeft/offsetWidth не зависят от transform: при нажатии ссылка
           ужимается через scale, и замер по rect давал «съёжившийся» бегунок */
        setIndicator({ left: target.offsetLeft, width: target.offsetWidth, ready: true })
    }, [])

    useLayoutEffect(() => {
        measure(scrubIndex)
    }, [pathname, scrubIndex, measure])

    useEffect(() => {
        const nav = navRef.current
        if (!nav) return
        const remeasure = () => measure(scrubIndex)
        const ro = new ResizeObserver(remeasure)
        ro.observe(nav)
        window.addEventListener('resize', remeasure)
        return () => {
            ro.disconnect()
            window.removeEventListener('resize', remeasure)
        }
    }, [scrubIndex, measure])

    const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return
        if (scrubbing.current) return

        pressOrigin.current = { x: event.clientX, y: event.clientY }
        hoverIndex.current = indexAt(event.clientX, event.clientY)
        setScrubIndex(hoverIndex.current)

        const move = (e: PointerEvent) => {
            if (!scrubbing.current) {
                const dx = e.clientX - pressOrigin.current.x
                const dy = e.clientY - pressOrigin.current.y
                if (Math.hypot(dx, dy) <= MOVE_TOLERANCE) return

                scrubbing.current = true
                const startIndex = hoverIndex.current ?? indexAt(e.clientX, e.clientY)
                hoverIndex.current = startIndex
                setScrubIndex(startIndex)
            }

            const index = indexAt(e.clientX, e.clientY)
            if (index === null || index === hoverIndex.current) return
            hoverIndex.current = index
            setScrubIndex(index)
        }

        const finish = (release: PointerEvent | null) => {
            cleanupRef.current?.()
            cleanupRef.current = null

            const index = release
                ? (indexAt(release.clientX, release.clientY) ?? hoverIndex.current)
                : null

            if (release) {
                suppressClick.current = true
                window.setTimeout(() => {
                    suppressClick.current = false
                }, 400)
            }

            scrubbing.current = false
            hoverIndex.current = null
            setScrubIndex(null)

            if (index !== null) select(index)
        }

        const up = (e: PointerEvent) => finish(e)
        const cancel = () => finish(null)

        const cleanup = () => {
            window.removeEventListener('pointermove', move)
            window.removeEventListener('pointerup', up)
            window.removeEventListener('pointercancel', cancel)
        }
        cleanupRef.current = cleanup

        window.addEventListener('pointermove', move)
        window.addEventListener('pointerup', up)
        window.addEventListener('pointercancel', cancel)
    }

    useEffect(
        () => () => {
            cleanupRef.current?.()
        },
        [],
    )

    const onClickCapture: MouseEventHandler<HTMLElement> = (event) => {
        if (!suppressClick.current) return
        event.preventDefault()
        event.stopPropagation()
        suppressClick.current = false
    }

    const onContextMenu: MouseEventHandler<HTMLElement> = (event) => event.preventDefault()
    const onDragStart: DragEventHandler<HTMLElement> = (event) => event.preventDefault()

    return {
        indicator,
        scrubIndex,
        selectionSignal,
        select,
        attachNav,
        handlers: {
            onPointerDown,
            onClickCapture,
            onContextMenu,
            onDragStart,
            onDragStartCapture: onDragStart,
        },
    }
}
