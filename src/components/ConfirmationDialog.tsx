import type { ReactNode } from 'react'
import { Button } from './Button'
import { Modal, ModalContent, ModalDescription, ModalTitle } from './Modal'

type ConfirmationDialogProps = Readonly<{
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  confirmLabel: string
  variant?: 'primary' | 'danger'
  pending?: boolean
  error?: string
  onConfirm: () => void
}>

/** 되돌리기 어려운 작업을 실행하기 전에 대상과 결과를 확인받는다. 처리 중에는 닫히지 않는다. */
export function ConfirmationDialog({ open, onOpenChange, title, description, confirmLabel, variant = 'primary', pending = false, error, onConfirm }: ConfirmationDialogProps) {
  return <Modal open={open} onOpenChange={(next) => { if (next || !pending) onOpenChange(next) }}>
    <ModalContent size="small" role="alertdialog">
      <ModalTitle>{title}</ModalTitle>
      <ModalDescription>{description}</ModalDescription>
      {error && <p className="confirmation-error" role="alert">{error}</p>}
      <div className="modal-actions">
        <Button size="small" variant="secondary" disabled={pending} onClick={() => onOpenChange(false)}>취소</Button>
        <Button size="small" variant={variant} disabled={pending} onClick={onConfirm}>{pending ? '처리 중…' : confirmLabel}</Button>
      </div>
    </ModalContent>
  </Modal>
}
