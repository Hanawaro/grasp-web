import { cn } from '@/shared/lib/utils'

interface TabIndicatorProps {
    left: number
    width: number
    ready: boolean
    scrubbing: boolean
}

export function TabIndicator({ left, width, ready, scrubbing }: TabIndicatorProps) {
    return (
        <span
            aria-hidden
            className={cn(
                'pointer-events-none absolute top-1 bottom-1 left-0 rounded-[26px] bg-[#787880]/[0.18] dark:bg-white/[0.14]',
                'transition-[transform,width,opacity] ease-[var(--ease-apple)]',
                scrubbing ? 'duration-150' : 'duration-300',
                ready ? 'opacity-100' : 'opacity-0',
            )}
            style={{ transform: `translateX(${left}px)`, width }}
        />
    )
}
