import * as RadixPopover from '@radix-ui/react-popover'
import type { ComponentPropsWithoutRef } from 'react'

export const Popover = RadixPopover.Root
export const PopoverTrigger = RadixPopover.Trigger
export const PopoverClose = RadixPopover.Close

type PopoverContentProps = ComponentPropsWithoutRef<typeof RadixPopover.Content>

export function PopoverContent({ className = '', side = 'bottom', sideOffset = 8, collisionPadding = 12, ...props }: PopoverContentProps) {
  return <RadixPopover.Portal><RadixPopover.Content className={`popover-content ${className}`.trim()} side={side} sideOffset={sideOffset} collisionPadding={collisionPadding} {...props} /></RadixPopover.Portal>
}
