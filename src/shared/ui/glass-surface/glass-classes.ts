import { cn } from '@/shared/lib/utils'

export type GlassVariant = 'panel' | 'bar'

const BASE = 'glass-strong backdrop-saturate-200 border-black/10 dark:border-white/10 '

const SHADOW =
    'shadow-[inset_0_1px_0_var(--g-glass-edge),0_2px_9px_rgba(0,0,0,0.10),0_-2px_8px_rgba(0,0,0,0.04)] ' +
    'dark:shadow-[0_2px_9px_rgba(0,0,0,0.35),0_-2px_8px_rgba(0,0,0,0.18)]'

/* без верхней внешней тени: у края экрана она всё равно обрезается */
const SHADOW_NO_TOP =
    'shadow-[inset_0_1px_0_var(--g-glass-edge),0_2px_9px_rgba(0,0,0,0.10)] ' +
    'dark:shadow-[0_2px_9px_rgba(0,0,0,0.35)]'

const VARIANT: Record<GlassVariant, string> = {
    panel: 'backdrop-blur-[28px] bg-white/35 dark:bg-[#3c3c3e]/40',
    bar: 'backdrop-blur-[15px] bg-white/55 dark:bg-[#3c3c3e]/55',
}

export function glassClassName(variant: GlassVariant = 'panel', topShadow = true): string {
    return cn(BASE, topShadow ? SHADOW : SHADOW_NO_TOP, VARIANT[variant])
}
