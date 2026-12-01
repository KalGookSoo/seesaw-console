import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { ReactElement, ReactNode } from 'react'

type TooltipProps = {
  children: ReactElement
  content: ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
}

export function Tooltip({ children, content, side = 'top' }: TooltipProps) {
  return <RadixTooltip.Provider delayDuration={400}>
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal><RadixTooltip.Content className="tooltip-content" side={side} sideOffset={7} collisionPadding={12}>
        {content}<RadixTooltip.Arrow className="tooltip-arrow" />
      </RadixTooltip.Content></RadixTooltip.Portal>
    </RadixTooltip.Root>
  </RadixTooltip.Provider>
}
