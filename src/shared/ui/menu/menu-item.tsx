import { Check } from 'lucide-react'

interface MenuItemProps {
    index: number
    label: string
    checked: boolean
    onSelect: () => void
}

export function MenuItem({ index, label, checked, onSelect }: MenuItemProps) {
    return (
        <button
            type="button"
            role="menuitemradio"
            aria-checked={checked}
            data-menu-item={index}
            onClick={(event) => {
                if (event.detail === 0) onSelect()
            }}
            className="relative z-10 flex w-full touch-none select-none items-center gap-2.5 rounded-[22px] px-3 py-2.5 text-left text-[15px] text-foreground [-webkit-touch-callout:none]"
        >
            <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                {checked && <Check className="h-4 w-4" aria-hidden />}
            </span>
            {label}
        </button>
    )
}
