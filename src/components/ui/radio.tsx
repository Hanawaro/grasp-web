import * as React from 'react'
import * as RadixRadio from '@radix-ui/react-radio-group'
import { cn } from '@/lib/utils'

const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadixRadio.Root>,
  React.ComponentPropsWithoutRef<typeof RadixRadio.Root>
>(({ className, ...props }, ref) => (
  <RadixRadio.Root ref={ref} className={cn('grid gap-2', className)} {...props} />
))
RadioGroup.displayName = 'RadioGroup'

const RadioGroupItem = React.forwardRef<
  React.ElementRef<typeof RadixRadio.Item>,
  React.ComponentPropsWithoutRef<typeof RadixRadio.Item>
>(({ className, ...props }, ref) => (
  <RadixRadio.Item
    ref={ref}
    className={cn(
      'peer aspect-square h-5 w-5 shrink-0 self-center rounded-full border border-border bg-input text-primary',
      'shadow-sm transition-colors',
      'focus-visible:outline-none',
      'disabled:cursor-not-allowed disabled:opacity-50',
      'data-[state=checked]:border-4 data-[state=checked]:border-primary data-[state=checked]:bg-transparent',
      className,
    )}
    {...props}
  >
    <RadixRadio.Indicator className="flex items-center justify-center">
      <span className="aspect-square h-2 w-2 rounded-full bg-primary" />
    </RadixRadio.Indicator>
  </RadixRadio.Item>
))
RadioGroupItem.displayName = 'RadioGroupItem'

export { RadioGroup, RadioGroupItem }
