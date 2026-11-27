import * as React from 'react'
import * as RadixTooltip from '@radix-ui/react-tooltip'
import { cn } from '@/lib/utils'

const TooltipProvider = RadixTooltip.Provider

const Tooltip = RadixTooltip.Root

const TooltipTrigger = RadixTooltip.Trigger

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof RadixTooltip.Content>,
  React.ComponentPropsWithoutRef<typeof RadixTooltip.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <RadixTooltip.Portal>
    <RadixTooltip.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        'z-[90] rounded-lg border border-card-border bg-card px-2.5 py-1.5 text-caption-1 font-medium text-foreground',
        'animate-scale-in shadow-md',
        className,
      )}
      {...props}
    />
  </RadixTooltip.Portal>
))
TooltipContent.displayName = 'TooltipContent'

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
