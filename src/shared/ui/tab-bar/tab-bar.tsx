import type { DragEventHandler, MouseEventHandler, PointerEventHandler, Ref } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { GlassSurface } from '../glass-surface/glass-surface'
import { TabIndicator } from './tab-indicator'

export interface TabBarItem {
    key: string
    label: string
    icon: LucideIcon
}

interface TabBarProps {
    items: readonly TabBarItem[]
    activeIndex: number
    scrubIndex: number | null
    selectionSignal?: number
    indicator: { left: number; width: number; ready: boolean }
    navRef: Ref<HTMLElement>
    onSelect: (index: number) => void
    handlers: {
        onPointerDown: PointerEventHandler<HTMLElement>
        onClickCapture: MouseEventHandler<HTMLElement>
        onContextMenu: MouseEventHandler<HTMLElement>
        onDragStart: DragEventHandler<HTMLElement>
        onDragStartCapture: DragEventHandler<HTMLElement>
    }
}

/** Нижняя навигация: только разметка, всё состояние приходит пропсами */
export function TabBar({
    items,
    activeIndex,
    scrubIndex,
    selectionSignal = 0,
    indicator,
    navRef,
    onSelect,
    handlers,
}: TabBarProps) {
    return (
        <nav
            ref={navRef}
            aria-label="Основная навигация"
            {...handlers}
            style={{ touchAction: 'pan-y' }}
            className="pointer-events-auto relative mx-auto flex w-full max-w-sm items-stretch rounded-[32px] p-1 select-none [-webkit-touch-callout:none]"
        >
            <GlassSurface
                variant="bar"
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-[32px]"
            />
            <TabIndicator
                left={indicator.left}
                width={indicator.width}
                ready={indicator.ready}
                scrubbing={scrubIndex !== null}
            />

            {items.map(({ key, label, icon: Icon }, index) => {
                const isMarked = scrubIndex !== null ? scrubIndex === index : activeIndex === index
                return (
                    <button
                        key={key}
                        type="button"
                        data-tab-item
                        data-tab-index={index}
                        aria-current={activeIndex === index ? 'page' : undefined}
                        onClick={() => onSelect(index)}
                        className={cn(
                            'relative z-10 flex flex-1 cursor-pointer flex-col items-center justify-center gap-[3px] rounded-[24px] px-1 pb-2 pt-1.5',
                            'transition-transform duration-200 ease-[var(--ease-apple)]',
                            scrubIndex === null ? 'active:scale-[0.94]' : 'active:scale-100',
                            'select-none [-webkit-touch-callout:none] [-webkit-user-drag:none]',
                            isMarked ? 'text-primary' : 'text-[#3c3c43]/80 dark:text-white/85',
                        )}
                    >
                        <Icon
                            /* сигнал меняется и при повторном выборе того же таба — key
                               пересоздаёт иконку и запускает анимацию заново */
                            key={`${key}-${activeIndex === index ? selectionSignal : 'idle'}`}
                            className={cn(
                                'h-[26px] w-[26px]',
                                activeIndex === index && 'animate-tab-pop',
                            )}
                            strokeWidth={1.7}
                            aria-hidden
                        />
                        <span className="text-[10px] font-medium leading-none tracking-[0.005em]">
                            {label}
                        </span>
                    </button>
                )
            })}
        </nav>
    )
}
