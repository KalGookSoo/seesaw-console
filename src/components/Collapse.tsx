import * as Collapsible from '@radix-ui/react-collapsible'
import type { ComponentPropsWithoutRef } from 'react'

export const Collapse = Collapsible.Root
export const CollapseTrigger = Collapsible.Trigger

export function CollapseContent({ className = '', children, ...props }: ComponentPropsWithoutRef<typeof Collapsible.Content>) {
  return <Collapsible.Content className={`collapse-content ${className}`.trim()} {...props}><div className="collapse-content-inner">{children}</div></Collapsible.Content>
}
