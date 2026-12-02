import { Modal, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { SiteEditForm } from './SiteEditForm'
import type { SiteEditValues } from './SiteEditForm'

type SiteFormModalProps = Readonly<{
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValues: SiteEditValues
  mode?: 'create' | 'edit'
  onSave: (values: SiteEditValues, profileImage: File | null) => void
}>

export function SiteFormModal({ open, onOpenChange, initialValues, mode = 'edit', onSave }: SiteFormModalProps) {
  return <Modal open={open} onOpenChange={onOpenChange}><ModalContent className="site-edit-modal" size="large"><ModalTitle>{mode === 'create' ? '사이트 생성' : '사이트 정보 수정'}</ModalTitle><ModalDescription>사이트 정보를 입력합니다. 예시 화면에서만 반영됩니다.</ModalDescription>{open && <SiteEditForm initialValues={initialValues} mode={mode} onSave={onSave} />}</ModalContent></Modal>
}
