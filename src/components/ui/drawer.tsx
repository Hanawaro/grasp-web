import * as React from 'react'
import * as RadixDialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

/*
 * Drawer — боковая панель на базе Radix Dialog с переопределённым
 * позиционированием. Compound как Dialog. Поддерживает стор open.
 */

const Drawer = RadixDialog.Root
const DrawerTrigger = RadixDialog.Trigger
const DrawerClose = RadixDialog.Close
const DrawerPortal = RadixDialog.Portal

const DrawerOverlay = React.forwardRef<
  React.ElementRef<typeof RadixDialog.Overlay>,
  React.ComponentPropsWithoutRef<typeof RadixDialog.Overlay>
>(({ className, ...props }, ref) => (
  <RadixDialog.Overlay
    ref={ref}
    className={cn('fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm animate-fade-in', className)}
    {...props}
  />
))
DrawerOverlay.displayName = 'DrawerOverlay'

interface DrawerContentProps extends React.ComponentPropsWithoutRef<typeof RadixDialog.Content> {
  side?: 'left' | 'right' | 'bottom'
}

const sideClasses: Record<NonNullable<DrawerContentProps['side']>, string> = {
  right: 'inset-y-0 right-0 h-full w-full max-w-md translate-x-0 border-l',
  left: 'inset-y-0 left-0 h-full w-full max-w-md -translate-x-0 border-r',
  bottom: 'inset-x-0 bottom-0 w-full rounded-t-3xl translate-y-0 border-t',
}

const DrawerContent = React.forwardRef<
  React.ElementRef<typeof RadixDialog.Content>,
  DrawerContentProps
>(({ className, side = 'right', children, ...props }, ref) => (
  <DrawerPortal>
    <DrawerOverlay />
    <RadixDialog.Content
      ref={ref}
      className={cn(
        'fixed z-[70] flex flex-col border-card-border bg-card shadow-lg',
        'data-[state=closed]:animate-slide-down-fade',
        side === 'bottom'
          ? 'data-[state=open]:animate-slide-up'
          : side === 'right'
            ? 'data-[state=open]:animate-slide-in-r'
            : 'data-[state=open]:animate-slide-in-l',
        sideClasses[side],
        className,
      )}
      {...props}
    >
      {/* grabber для нижнего шита — визуальная подсказка, что панель смахивается */}
      {side === 'bottom' && (
        <span aria-hidden className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-fill" />
      )}
      {/* кнопка закрытия: на телефоне панель занимает всю ширину, клик по фону недоступен */}
      <RadixDialog.Close
        aria-label="Закрыть"
        className={cn(
          'absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full',
          'bg-fill-tertiary text-label-secondary transition-colors hover:bg-fill',
          'focus-visible:outline-none',
        )}
      >
        <X className="h-4 w-4" aria-hidden />
      </RadixDialog.Close>
      {children}
    </RadixDialog.Content>
  </DrawerPortal>
))
DrawerContent.displayName = 'DrawerContent'

function DrawerHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col gap-1 border-b border-separator p-5 pr-14', className)}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn('text-title-3 font-semibold text-foreground', className)} {...props} />
}

function DrawerDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-footnote text-label-secondary', className)} {...props} />
}

export {
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerPortal,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
}
