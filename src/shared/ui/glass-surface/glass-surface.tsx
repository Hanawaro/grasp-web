import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils'
import { glassClassName, type GlassVariant } from './glass-classes'

interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
    variant?: GlassVariant
    /** внешняя тень сверху; у верхнего края экрана её обрезает вьюпорт */
    topShadow?: boolean
}

/** Единая текстура стекла: панели меню/подтверждений и полосы навигации */
export const GlassSurface = forwardRef<HTMLDivElement, GlassSurfaceProps>(
    ({ variant = 'panel', topShadow = true, className, ...props }, ref) => (
        <div ref={ref} className={cn(glassClassName(variant, topShadow), className)} {...props} />
    ),
)

GlassSurface.displayName = 'GlassSurface'
