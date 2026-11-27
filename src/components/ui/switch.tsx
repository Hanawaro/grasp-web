import * as React from 'react'
import * as RadixSwitch from '@radix-ui/react-switch'
import { cn } from '@/lib/utils'

/*
 * Switch на Radix — ios-подобный тумблер.
 */

const Switch = React.forwardRef<
  React.ElementRef<typeof RadixSwitch.Root>,
  React.ComponentPropsWithoutRef<typeof RadixSwitch.Root>
>(({ className, ...props }, ref) => (
  <RadixSwitch.Root
    ref={ref}
    className={cn(
      'peer inline-flex h-[31px] w-[51px] shrink-0 cursor-pointer items-center rounded-full p-[2px]',
      'transition-colors duration-200 ease-out',
      'focus-visible:outline-none',
      'disabled:cursor-not-allowed disabled:opacity-40',
      'data-[state=checked]:bg-system-green data-[state=unchecked]:bg-fill',
      className,
    )}
    {...props}
  >
    <RadixSwitch.Thumb
      className={cn(
        'pointer-events-none block h-[27px] w-[27px] rounded-full bg-white shadow-sm',
        'transition-transform duration-200 ease-out',
        /* ход = 51 - 2*padding(2) - 27 = 20px, чтобы бегунок сохранял отступ 2px с обеих сторон */
        'data-[state=checked]:translate-x-[20px] data-[state=unchecked]:translate-x-0',
      )}
    />
  </RadixSwitch.Root>
))
Switch.displayName = 'Switch'

export { Switch }
