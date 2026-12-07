import { useLocation } from 'react-router-dom'
import { TabBar } from '@/shared/ui/tab-bar/tab-bar'
import { NAV_ITEMS } from './app-nav'
import { useTabScrub } from './hooks/use-tab-scrub'

export function MobileTabBar() {
    const { pathname } = useLocation()
    const { indicator, scrubIndex, selectionSignal, select, attachNav, handlers } = useTabScrub()

    const items = NAV_ITEMS.map(({ to, label, icon }) => ({ key: to, label, icon }))
    const activeIndex = NAV_ITEMS.findIndex(
        ({ to }) => pathname === to || pathname.startsWith(`${to}/`),
    )

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 land:bottom-1.5 z-40 pb-[max(0.75rem,calc(env(safe-area-inset-bottom)-0.8rem))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] desk:hidden">
            <TabBar
                items={items}
                activeIndex={activeIndex}
                scrubIndex={scrubIndex}
                selectionSignal={selectionSignal}
                indicator={indicator}
                navRef={attachNav}
                onSelect={select}
                handlers={handlers}
            />
        </div>
    )
}
