import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/*
 * Card — compound-компонент: инкапсулирует составные части (Header/Title/
 * Description/Content/Footer/Media), чтобы сохранить единую семантическую
 * разметку и стратегию вариантов поверхности.
 */

const cardVariants = cva('panel overflow-hidden flex flex-col', {
  variants: {
    variant: {
      default: '',
      glass: 'glass rounded-2xl',
      outline: 'bg-transparent border border-separator',
      elevated: 'bg-card border border-card-border rounded-2xl shadow-md',
    },
    padding: {
      none: '',
      sm: 'p-4',
      md: 'p-5',
      lg: 'p-6',
    },
  },
  defaultVariants: { variant: 'default', padding: 'md' },
})

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {}

function Card({ className, variant, padding, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant, padding, className }))} {...props} />
}

function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1 p-5', className)} {...props} />
}

function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-base font-semibold text-foreground', className)} {...props} />
}

function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />
}

function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 pt-0', className)} {...props} />
}

function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex items-center gap-2 p-5 pt-0', className)} {...props} />
}

/** Медиа-блок для изображений с автоподгонкой */
function CardMedia({ className, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
  return <img className={cn('aspect-video w-full object-cover', className)} {...props} />
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardMedia }
