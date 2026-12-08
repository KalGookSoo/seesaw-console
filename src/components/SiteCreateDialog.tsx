import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { createSiteRequest, useSession } from '../auth/session'
import { Button } from './Button'
import { FormField } from './FormField'
import { Modal, ModalContent, ModalDescription, ModalTitle } from './Modal'

export function SiteCreateDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const [name, setName] = useState('')
  const [domain, setDomain] = useState('')
  const [description, setDescription] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)
  const domainRef = useRef<HTMLInputElement>(null)
  const { setUser } = useSession()
  const navigate = useNavigate()
  const nameError = submitted && !name.trim() ? '사이트 이름을 입력해 주세요.' : ''
  const validDomain = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(domain.trim())
  const domainError = !submitted ? '' : !domain.trim() ? '도메인을 입력해 주세요.' : !validDomain ? '프로토콜이나 경로를 제외한 도메인을 입력해 주세요.' : ''
  async function submit() {
    if (pending) return
    setSubmitted(true); setError('')
    if (!name.trim()) { nameRef.current?.focus(); return }
    if (!validDomain) { domainRef.current?.focus(); return }
    const body = new FormData()
    body.set('name', name.trim()); body.set('domainName', domain.trim().toLowerCase()); body.set('description', description.trim())
    body.set('searchEngineExposed', 'false'); body.set('imageExposed', 'false')
    setPending(true)
    try {
      const response = await createSiteRequest(body)
      if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!response.ok) { setError(response.status === 409 ? '이미 등록된 도메인입니다. 다른 도메인을 입력해 주세요.' : response.status === 403 ? '사이트를 생성할 권한이 없습니다.' : response.status === 400 || response.status === 422 ? '입력한 사이트 정보를 확인해 주세요.' : '생성 결과를 확인하지 못했습니다. 사이트 목록을 확인해 주세요.'); return }
      const site = await response.json() as { id: string }
      onCreated(site.id)
    } catch { setError('생성 결과를 확인하지 못했습니다. 연결 상태와 사이트 목록을 확인해 주세요.') }
    finally { setPending(false) }
  }
  return <Modal open onOpenChange={(open) => { if (!open && !pending) onClose() }}><ModalContent size="small" onInteractOutside={(event) => { if (pending) event.preventDefault() }} onEscapeKeyDown={(event) => { if (pending) event.preventDefault() }}><ModalTitle>사이트 생성</ModalTitle><ModalDescription>사이트 이름과 실제 사용할 도메인을 입력하세요. 생성 후 이 계정이 사이트 관리자가 됩니다. 검색 엔진과 이미지 노출은 기본적으로 꺼집니다.</ModalDescription><form className="site-create-form" noValidate onSubmit={(event) => { event.preventDefault(); void submit() }}><FormField ref={nameRef} label="사이트 이름" maxLength={255} value={name} onChange={(event) => setName(event.target.value)} required disabled={pending} error={nameError} placeholder="예: 리뷰" /><FormField ref={domainRef} label="도메인" maxLength={253} value={domain} onChange={(event) => setDomain(event.target.value)} required disabled={pending} error={domainError} placeholder="예: review.example.com" hint="프로토콜을 제외한 호스트 이름을 입력하세요." /><FormField label="설명" maxLength={255} value={description} onChange={(event) => setDescription(event.target.value)} disabled={pending} placeholder="사이트에 대한 간단한 설명" />{error && <p className="site-create-error" role="alert">{error}</p>}<div className="modal-actions"><Button size="small" variant="secondary" onClick={onClose} disabled={pending}>취소</Button><Button size="small" type="submit" disabled={pending}>{pending ? '생성 중…' : '사이트 생성'}</Button></div></form></ModalContent></Modal>
}
