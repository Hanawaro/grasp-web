import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/shared/lib/utils'
import { NavIconButton } from '@/shared/ui/nav/nav-icon-button'
import { PageTitle } from '@/shared/ui/nav/page-title'
import { useNavTitle } from './hooks/use-nav-title'
import { useScrolled } from './hooks/use-scrolled'

const BACK_LEAVE_MS = 150

interface AppTopBarProps {
    title: string
    backTo?: string
}

export function AppTopBar({ title, backTo }: AppTopBarProps) {
    const elevated = useScrolled()
    const { current, leaving } = useNavTitle(title)
    const navigate = useNavigate()
    const [backLeaving, setBackLeaving] = useState(false)
    const timer = useRef<number | undefined>(undefined)

    useEffect(() => () => window.clearTimeout(timer.current), [])

    const onBackClick = (event: MouseEvent<HTMLElement>) => {
        if (!backTo || backLeaving) return
        event.preventDefault()
        setBackLeaving(true)
        timer.current = window.setTimeout(() => {
            navigate(backTo)
            setBackLeaving(false)
        }, BACK_LEAVE_MS)
    }

    return (
        <header
            className={cn(
                'sticky top-0 z-30 w-full border-b bg-background transition-[border-color] duration-300 ease-out',
                'pt-[env(safe-area-inset-top)] md:pt-[calc(env(safe-area-inset-top)+0.625rem)]',
                elevated ? 'border-separator/70' : 'border-transparent',
            )}
        >
            <div className="relative flex h-11 w-full items-center justify-center px-14">
                {backTo && (
                    <NavIconButton
                        icon={ChevronLeft}
                        label="Назад"
                        href={backTo}
                        onClick={onBackClick}
                        leaving={backLeaving}
                        className="absolute left-3 top-[calc(50%-19px)] z-10 md:left-[13px]"
                    />
                )}
                <PageTitle current={current} leaving={leaving} />
            </div>
        </header>
    )
}
