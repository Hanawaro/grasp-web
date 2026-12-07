import { cn } from '@/shared/lib/utils'
import { Spinner } from '../spinner/spinner'

export interface PageTitleView {
    key: string
    label: string
}

interface PageTitleProps {
    current: PageTitleView
    leaving?: PageTitleView | null
    clamp?: boolean
}

function TitleContent({ item, clamp }: { item: PageTitleView; clamp: boolean }) {
    return (
        <>
            {item.key !== 'title' && <Spinner />}
            <span className={clamp ? 'truncate' : 'whitespace-nowrap'}>{item.label}</span>
        </>
    )
}

/** Заголовок навигации с кроссфейдом при смене состояния */
export function PageTitle({ current, leaving, clamp = true }: PageTitleProps) {
    return (
        <h1
            aria-live="polite"
            className="relative flex h-full min-w-0 items-center justify-center text-[17px] font-semibold leading-none tracking-[-0.01em]"
        >
            {leaving && (
                <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                >
                    <span
                        key={`out-${leaving.key}-${leaving.label}`}
                        className="flex animate-title-out items-center gap-1.5 whitespace-nowrap"
                    >
                        <TitleContent item={leaving} clamp={false} />
                    </span>
                </span>
            )}
            <span
                key={`in-${current.key}-${current.label}`}
                className={cn(
                    'flex min-w-0 items-center gap-1.5',
                    leaving ? 'animate-title-in-delayed' : 'animate-title-in',
                )}
            >
                <TitleContent item={current} clamp={clamp} />
            </span>
        </h1>
    )
}
