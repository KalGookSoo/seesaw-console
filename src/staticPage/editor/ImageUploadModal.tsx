import { useId, useRef, useState } from 'react'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../../components/Modal'

export type UploadedImage = { id: string; url: string; originalName: string }
export type ImageUploader = (files: File[], onProgress: (percent: number) => void) => Promise<UploadedImage[]>

export const MAX_UPLOAD_FILES = 20
const MAX_FILE_SIZE = 10 * 1024 * 1024
const ACCEPT = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

/** 공통 이미지 업로드 모달. 여러 장(최대 20장)을 올리고 업로드한 이미지를 돌려준다. */
export function ImageUploadModal({ open, multiple, onOpenChange, upload, onUploaded }: { open: boolean; multiple: boolean; onOpenChange: (open: boolean) => void; upload: ImageUploader; onUploaded: (images: UploadedImage[]) => void }) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')
  function reset() { setFiles([]); setProgress(null); setError(''); if (inputRef.current) inputRef.current.value = '' }
  function choose(list: FileList | null) {
    const chosen = Array.from(list ?? [])
    setError('')
    if (chosen.length > (multiple ? MAX_UPLOAD_FILES : 1)) { setError(multiple ? `이미지는 한 번에 ${MAX_UPLOAD_FILES}장까지 올릴 수 있습니다.` : '이미지를 한 장만 선택해 주세요.'); setFiles([]); return }
    if (chosen.some((file) => !ACCEPT.includes(file.type))) { setError('JPG, PNG, GIF, WEBP 이미지만 올릴 수 있습니다.'); setFiles([]); return }
    if (chosen.some((file) => file.size > MAX_FILE_SIZE)) { setError('이미지는 한 장당 10MB까지 올릴 수 있습니다.'); setFiles([]); return }
    setFiles(chosen)
  }
  async function submit() {
    if (!files.length || progress !== null) return
    setProgress(0); setError('')
    try {
      const images = await upload(files, setProgress)
      onUploaded(images)
      reset()
      onOpenChange(false)
    } catch (cause) {
      setProgress(null)
      setError(cause instanceof Error ? cause.message : '이미지를 올리지 못했습니다.')
    }
  }
  return <Modal open={open} onOpenChange={(next) => { if (progress === null) { if (!next) reset(); onOpenChange(next) } }}>
    <ModalContent size="small" className="sp-upload-modal">
      <ModalTitle>이미지 올리기</ModalTitle>
      <ModalDescription>{multiple ? `JPG·PNG·GIF·WEBP 이미지를 한 번에 ${MAX_UPLOAD_FILES}장까지, 한 장당 10MB까지 올릴 수 있습니다.` : 'JPG·PNG·GIF·WEBP 이미지 한 장(10MB까지)을 올립니다.'}</ModalDescription>
      <div className="modal-body">
        <label className="form-field-label" htmlFor={inputId}>이미지 파일</label>
        <input ref={inputRef} id={inputId} className="input" type="file" accept={ACCEPT.join(',')} multiple={multiple} disabled={progress !== null} onChange={(event) => choose(event.target.files)} />
        {files.length > 0 && <p className="sp-upload-summary">{files.length}장 선택됨</p>}
        {progress !== null && <div className="sp-upload-progress"><progress className="progress" max={100} value={progress} aria-label="업로드 진행률" /><span role="status">{progress}% 올리는 중</span></div>}
        {error && <Alert variant="danger" title="이미지를 올릴 수 없습니다">{error}</Alert>}
      </div>
      <div className="modal-actions"><Button size="small" variant="secondary" disabled={progress !== null} onClick={() => { reset(); onOpenChange(false) }}>취소</Button><Button size="small" disabled={!files.length || progress !== null} onClick={() => void submit()}>{progress !== null ? '올리는 중…' : '올리기'}</Button></div>
    </ModalContent>
  </Modal>
}
