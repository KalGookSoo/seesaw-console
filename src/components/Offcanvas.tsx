import * as Dialog from '@radix-ui/react-dialog'
import type { ComponentPropsWithoutRef } from 'react'
import { CloseButton } from './CloseButton'

export const Offcanvas = Dialog.Root
export const OffcanvasTrigger = Dialog.Trigger
export const OffcanvasClose = Dialog.Close
export const OffcanvasTitle = Dialog.Title
export const OffcanvasDescription = Dialog.Description

type OffcanvasContentProps = ComponentPropsWithoutRef<typeof Dialog.Content> & { side?: 'left' | 'right' | 'bottom' }

export function OffcanvasContent({ children, className = '', side = 'right', ...props }: OffcanvasContentProps) {
  return <Dialog.Portal><Dialog.Overlay className="offcanvas-overlay" /><Dialog.Content aria-modal="true" className={`offcanvas-content offcanvas-content--${side} ${className}`.trim()} {...props}>
    <Dialog.Close asChild><CloseButton className="offcanvas-close" label="패널 닫기" size="small" /></Dialog.Close>
    {children}
  </Dialog.Content></Dialog.Portal>
}
