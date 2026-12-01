import * as React from 'react'
import * as RadixDropdown from '@radix-ui/react-dropdown-menu'
import { cn } from '@/lib/utils'

/*
 * DropdownMenu на Radix: роль menu/item, клавиатурная навигация.
 * Compound-структура как в Radix.
 */

interface DropdownContextValue {
  open: boolean
  setOpen: (next: boolean) => void
}

const DropdownContext = React.createContext<DropdownContextValue | null>(null)

type DropdownRootProps = React.ComponentPropsWithoutRef<typeof RadixDropdown.Root>

function DropdownMenu({
  open: openProp,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: DropdownRootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(Boolean(defaultOpen))
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp : uncontrolledOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange],
  )

  const value = React.useMemo(() => ({ open, setOpen }), [open, setOpen])

  return (
    <DropdownContext.Provider value={value}>
      <RadixDropdown.Root modal={false} open={open} onOpenChange={setOpen} {...props}>
        {children}
      </RadixDropdown.Root>
    </DropdownContext.Provider>
  )
}

const DropdownMenuTrigger = React.forwardRef<
  React.ElementRef<typeof RadixDropdown.Trigger>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Trigger>
>(({ onClick, ...props }, ref) => {
  const context = React.useContext(DropdownContext)
  const applyIntent = (event: { preventDefault: () => void }) => {
    if (!context) {
      return
    }

    context.setOpen(true)
    event.preventDefault()
  }

  return (
    <RadixDropdown.Trigger
      ref={ref}
      onClick={(event) => {
        applyIntent(event)
        onClick?.(event)
      }}
      {...props}
    />
  )
})
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger'

const DropdownMenuGroup = RadixDropdown.Group
const DropdownMenuPortal = RadixDropdown.Portal
const DropdownMenuSub = RadixDropdown.Sub
const DropdownMenuRadioGroup = RadixDropdown.RadioGroup

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof RadixDropdown.Content>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <RadixDropdown.Portal>
    <RadixDropdown.Content
      ref={ref}
      sideOffset={sideOffset}
      collisionPadding={8}
      avoidCollisions
      sticky="always"
      className={cn(
        'z-[80] max-w-[calc(100vw-1rem)] min-w-[12rem] overflow-hidden rounded-xl border border-card-border bg-card p-1 shadow-lg animate-scale-in',
        className,
      )}
      {...props}
    />
  </RadixDropdown.Portal>
))
DropdownMenuContent.displayName = 'DropdownMenuContent'

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof RadixDropdown.Item>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Item>
>(({ className, ...props }, ref) => (
  <RadixDropdown.Item
    ref={ref}
    className={cn(
      'relative flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm outline-none',
      'transition-colors focus:bg-accent focus:text-accent-foreground',
      'data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
      className,
    )}
    {...props}
  />
))
DropdownMenuItem.displayName = 'DropdownMenuItem'

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof RadixDropdown.Label>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Label>
>(({ className, ...props }, ref) => (
  <RadixDropdown.Label
    ref={ref}
    className={cn('px-2.5 py-1.5 text-xs font-medium text-muted-foreground', className)}
    {...props}
  />
))
DropdownMenuLabel.displayName = 'DropdownMenuLabel'

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof RadixDropdown.Separator>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Separator>
>(({ className, ...props }, ref) => (
  <RadixDropdown.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-border', className)}
    {...props}
  />
))
DropdownMenuSeparator.displayName = 'DropdownMenuSeparator'

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuRadioGroup,
}
