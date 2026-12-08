import * as Dialog from '@radix-ui/react-dialog'
import type { ComponentPropsWithoutRef } from 'react'
import { CloseButton } from './CloseButton'

export const Modal = Dialog.Root
export const ModalTrigger = Dialog.Trigger
export const ModalClose = Dialog.Close
export const ModalTitle = Dialog.Title
export function ModalDescription({ className = '', ...props }: ComponentPropsWithoutRef<typeof Dialog.Description>) {
  return <Dialog.Description className={`modal-description ${className}`.trim()} {...props} />
}

type ModalContentProps = ComponentPropsWithoutRef<typeof Dialog.Content> & { size?: 'small' | 'medium' | 'large' }

export function ModalContent({ children, className = '', size = 'medium', ...props }: ModalContentProps) {
  return <Dialog.Portal><Dialog.Overlay className="modal-overlay" /><Dialog.Content aria-modal="true" className={`modal-content modal-content--${size} ${className}`.trim()} {...props}>
    <Dialog.Close asChild><CloseButton className="modal-close" label="모달 닫기" size="small" /></Dialog.Close>
    {children}
  </Dialog.Content></Dialog.Portal>
}
