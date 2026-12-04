import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils'
import { glassClassName, type GlassVariant } from './glass-classes'

interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
    variant?: GlassVariant
}

/** Единая текстура стекла: панели меню/подтверждений и полосы навигации */
export const GlassSurface = forwardRef<HTMLDivElement, GlassSurfaceProps>(
    ({ variant = 'panel', className, ...props }, ref) => (
        <div ref={ref} className={cn(glassClassName(variant), className)} {...props} />
    ),
)

GlassSurface.displayName = 'GlassSurface'
