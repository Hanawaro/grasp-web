import * as React from 'react'
import * as RadixDialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

/*
 * Modal / Dialog на Radix. Compound-компонент: Dialog + DialogTrigger +
 * DialogContent + DialogHeader + DialogTitle + DialogDescription + DialogClose +
 * DialogFooter. Наследует focus-management, Esc, роль dialog от Radix.
 * Анимацию входа делаем через классы (animate-scale-in) вместо Framer,
 * чтобы бандл @kit не тянул лишний код для этого блока.
 */

const Dialog = RadixDialog.Root
const DialogTrigger = RadixDialog.Trigger
const DialogClose = RadixDialog.Close
const DialogPortal = RadixDialog.Portal

const DialogOverlay = React.forwardRef<
    React.ElementRef<typeof RadixDialog.Overlay>,
    React.ComponentPropsWithoutRef<typeof RadixDialog.Overlay>
>(({ className, ...props }, ref) => (
    <RadixDialog.Overlay
        ref={ref}
        className={cn(
            'fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm backdrop-saturate-150 data-[state=closed]:animate-fade-out',
            className,
        )}
        {...props}
    />
))
DialogOverlay.displayName = 'DialogOverlay'

interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof RadixDialog.Content> {
    /** Скрыть крестик — для коротких подтверждений */
    hideClose?: boolean
}

const DialogContent = React.forwardRef<
    React.ElementRef<typeof RadixDialog.Content>,
    DialogContentProps
>(({ className, children, hideClose, ...props }, ref) => (
    <DialogPortal>
        <DialogOverlay />
        <RadixDialog.Content
            ref={ref}
            className={cn(
                'fixed left-1/2 top-1/2 z-[70] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2',
                'rounded-2xl border border-card-border bg-card p-5 shadow-lg animate-scale-in data-[state=closed]:animate-scale-out sm:p-6',
                'max-h-[85vh] overflow-y-auto focus:outline-none',
                className,
            )}
            {...props}
        >
            {children}
            {!hideClose && (
                <RadixDialog.Close
                    className={cn(
                        'absolute right-4 top-4 inline-flex h-7 w-7 items-center justify-center rounded-full',
                        'bg-fill-tertiary text-label-secondary transition-colors hover:bg-fill focus-visible:outline-none',
                    )}
                    aria-label="Закрыть"
                >
                    <X className="h-3.5 w-3.5" />
                </RadixDialog.Close>
            )}
        </RadixDialog.Content>
    </DialogPortal>
))
DialogContent.displayName = 'DialogContent'

function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('flex flex-col gap-1.5 text-left', className)} {...props} />
}

function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
            {...props}
        />
    )
}

const DialogTitle = React.forwardRef<
    React.ElementRef<typeof RadixDialog.Title>,
    React.ComponentPropsWithoutRef<typeof RadixDialog.Title>
>(({ className, ...props }, ref) => (
    <RadixDialog.Title
        ref={ref}
        className={cn('text-title-3 font-semibold text-foreground', className)}
        {...props}
    />
))
DialogTitle.displayName = 'DialogTitle'

const DialogDescription = React.forwardRef<
    React.ElementRef<typeof RadixDialog.Description>,
    React.ComponentPropsWithoutRef<typeof RadixDialog.Description>
>(({ className, ...props }, ref) => (
    <RadixDialog.Description
        ref={ref}
        className={cn('text-footnote text-label-secondary', className)}
        {...props}
    />
))
DialogDescription.displayName = 'DialogDescription'

export {
    Dialog,
    DialogTrigger,
    DialogClose,
    DialogPortal,
    DialogOverlay,
    DialogContent,
    DialogHeader,
    DialogFooter,
    DialogTitle,
    DialogDescription,
}
