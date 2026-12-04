import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/shared/lib/utils'
import { useThemeStore } from '@/features/theme/theme-store'
import type { AppDefinition } from '@/features/apps/models/app-sections'

interface AppTileProps {
    app: AppDefinition
    onOpen: () => void
}

export function AppTile({ app, onOpen }: AppTileProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: app.id,
    })
    const Icon = app.icon
    const theme = useThemeStore((s) => s.theme)
    const gradient = theme === 'dark' ? app.gradientDark : app.gradient

    return (
        <div
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            {...attributes}
            {...listeners}
            onClick={onOpen}
            className={cn(
                'group cursor-grab touch-manipulation select-none outline-none [-webkit-touch-callout:none]',
                'focus-visible:rounded-[14px] focus-visible:ring-2 focus-visible:ring-primary',
                isDragging && 'z-10 cursor-grabbing',
            )}
        >
            <div
                style={{ backgroundImage: gradient }}
                className={cn(
                    'relative flex aspect-[1.08] flex-col justify-between overflow-hidden rounded-[16px] p-3.5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),var(--g-shadow-sm)]',
                    'transition duration-200 ease-[var(--ease-apple)] md:aspect-[1.22] md:rounded-[18px] md:p-4',
                    isDragging
                        ? 'scale-105 shadow-[var(--g-shadow-lg)]'
                        : 'group-active:scale-[0.97] md:group-hover:-translate-y-1 md:group-hover:shadow-[var(--g-shadow-lg)]',
                )}
            >
                <Icon
                    className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 text-white/10 transition-colors duration-200 md:h-32 md:w-32 md:group-hover:text-white/20"
                    strokeWidth={1.2}
                    aria-hidden
                />
                <span className="relative flex h-7 w-7 items-center justify-center rounded-[8px] bg-white/25 md:h-8 md:w-8 md:rounded-[9px]">
                    <Icon className="h-4 w-4 md:h-[18px] md:w-[18px]" strokeWidth={2} aria-hidden />
                </span>
                <span className="relative flex flex-col gap-1">
                    <span className="line-clamp-2 text-[17px] font-semibold leading-[1.1] md:text-[19px]">
                        {app.label}
                    </span>
                    <span className="line-clamp-2 text-[12px] font-medium leading-snug text-white/80 md:text-[13px]">
                        {app.subtitle}
                    </span>
                </span>
            </div>
        </div>
    )
}
