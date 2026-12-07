import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/shared/lib/utils'
import { GlassSurface } from '@/shared/ui/glass-surface/glass-surface'
import { NavIconButton } from '@/shared/ui/nav/nav-icon-button'
import { PageTitle } from '@/shared/ui/nav/page-title'
import { useNavTitle } from './hooks/use-nav-title'

const BACK_LEAVE_MS = 350
const BACK_PRESS_MS = 160
const TITLE_WIDTH_CLEANUP_MS = 320

interface AppTopBarProps {
    title: string
    backTo?: string
}

function backMotionClass(leaving: boolean, pressed: boolean): string {
    if (leaving) return 'pointer-events-none scale-90 opacity-0'
    if (pressed) return 'scale-[1.08] bg-white/75! duration-100 dark:bg-[#3c3c3e]/75!'
    return 'scale-100 opacity-100 duration-300'
}

export function AppTopBar({ title, backTo }: AppTopBarProps) {
    const { current, leaving } = useNavTitle(title)
    const navigate = useNavigate()
    const [backLeaving, setBackLeaving] = useState(false)
    const [backPressed, setBackPressed] = useState(false)
    const [titleAnimating, setTitleAnimating] = useState(false)
    const timer = useRef<number | undefined>(undefined)
    const pressTimer = useRef<number | undefined>(undefined)
    const titleTimer = useRef<number | undefined>(undefined)
    const titleRef = useRef<HTMLDivElement>(null)
    const titleWidth = useRef(0)
    /* адрес «назад» на время, пока кнопка доигрывает уход уже на новом экране */
    const [leavingHref, setLeavingHref] = useState<string | null>(null)

    useEffect(
        () => () => {
            window.clearTimeout(timer.current)
            window.clearTimeout(pressTimer.current)
            window.clearTimeout(titleTimer.current)
        },
        [],
    )

    useEffect(() => {
        const onResize = () => {
            if (titleAnimating) return
            const el = titleRef.current
            if (!el) return
            el.style.width = 'auto'
            titleWidth.current = Math.ceil(el.getBoundingClientRect().width)
        }
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
    }, [titleAnimating])

    useLayoutEffect(() => {
        const el = titleRef.current
        if (!el) return

        el.style.width = 'auto'
        /* ceil — чтобы после анимации не осталось многоточия из-за субпикселей */
        const next = Math.ceil(el.getBoundingClientRect().width)
        const previous = titleWidth.current
        titleWidth.current = next

        if (!previous || Math.abs(previous - next) < 1) {
            window.clearTimeout(titleTimer.current)
            setTitleAnimating(false)
            el.style.width = ''
            return
        }

        setTitleAnimating(true)
        window.clearTimeout(titleTimer.current)
        titleTimer.current = window.setTimeout(() => {
            setTitleAnimating(false)
            if (titleRef.current) titleRef.current.style.width = ''
        }, TITLE_WIDTH_CLEANUP_MS)

        el.style.width = `${previous}px`
        void el.offsetWidth
        el.style.width = `${next}px`
    }, [current.key, current.label])

    /* короткий клик не должен раздувать кнопку — рост только при удержании */
    const startPress = () => {
        window.clearTimeout(pressTimer.current)
        pressTimer.current = window.setTimeout(() => setBackPressed(true), BACK_PRESS_MS)
    }

    const cancelPress = () => {
        window.clearTimeout(pressTimer.current)
        setBackPressed(false)
    }

    const onBackClick = (event: MouseEvent<HTMLElement>) => {
        if (!backTo || backLeaving) return
        event.preventDefault()
        cancelPress()
        setLeavingHref(backTo)
        setBackLeaving(true)
        /* экран меняем сразу, а кнопка доигрывает исчезновение поверх нового */
        navigate(backTo)
        timer.current = window.setTimeout(() => setBackLeaving(false), BACK_LEAVE_MS)
    }

    const backMotion = backMotionClass(backLeaving, backPressed)
    const backHref = backTo ?? leavingHref ?? undefined

    return (
        <header
            className={cn(
                'fixed left-[env(safe-area-inset-left)] right-[env(safe-area-inset-right)] top-1 z-30 desk:left-[264px]',
                'land:pt-[4px] desk:pt-[0.625rem]',
            )}
            // style={{ backgroundColor: 'red' }}
        >
            <div className="relative flex h-11 w-full items-center justify-center px-14">
                {backHref && (backTo || backLeaving) && (
                    <GlassSurface
                        variant="bar"
                        topShadow={false}
                        onPointerDown={startPress}
                        onPointerUp={cancelPress}
                        onPointerLeave={cancelPress}
                        onPointerCancel={cancelPress}
                        /* длительность ухода задаёт тот же BACK_LEAVE_MS, что и таймер */
                        style={
                            backLeaving ? { transitionDuration: `${BACK_LEAVE_MS}ms` } : undefined
                        }
                        className={cn(
                            'absolute left-3 top-[calc(50%-22px)] z-10 flex h-11 items-center rounded-full px-[3px] desk:left-[13px]',
                            'transition-[transform,opacity,background-color] ease-[var(--ease-apple)]',
                            !backLeaving && 'animate-back-in',
                            /* hover — на всём стекле, включая поля по краям */
                            !backLeaving &&
                                !backPressed &&
                                'hover:bg-white/70! dark:hover:bg-[#3c3c3e]/70!',
                            backMotion,
                        )}
                    >
                        <NavIconButton
                            icon={ChevronLeft}
                            label="Назад"
                            href={backHref}
                            onClick={onBackClick}
                            leaving={backLeaving}
                            animate={false}
                            className="bg-transparent hover:bg-transparent"
                        />
                    </GlassSurface>
                )}
                <GlassSurface
                    ref={titleRef}
                    variant="bar"
                    topShadow={false}
                    className={cn(
                        'flex h-11 min-w-0 max-w-full items-center justify-center overflow-hidden rounded-full px-[22px]',
                        'transition-[width] duration-300 ease-[var(--ease-apple)]',
                    )}
                >
                    <PageTitle
                        current={current}
                        leaving={leaving}
                        clamp={!leaving && !titleAnimating}
                    />
                </GlassSurface>
            </div>
        </header>
    )
}
