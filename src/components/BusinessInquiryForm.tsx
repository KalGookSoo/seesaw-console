import { lazy, Suspense, useId, useRef, useState } from 'react'
import { collectInlineImages, collectInlineVideos } from '../utils/inlineImages'
import { Alert } from './Alert'
import { Button } from './Button'
import { FormField } from './FormField'
import { Spinner } from './Display'
import '../staticContent/ss-blocks.css'

// 첫 화면이 무거워지지 않도록 편집기는 따로 내려받는다
const RichTextEditor = lazy(() => import('../staticContent/RichTextEditor').then((module) => ({ default: module.RichTextEditor })))

const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
const MB = 1024 * 1024
const MAX_FILES = 5

type Errors = { name?: string; email?: string; title?: string; content?: string }

/** 첨부 제한은 서버(CreateBusinessInquiryRequest)와 같다. */
function uploadError(images: File[], videos: File[], files: File[]) {
  if (images.length + videos.length + files.length > MAX_FILES) return `이미지, 동영상, 파일은 모두 합해 ${MAX_FILES}개까지 올릴 수 있습니다.`
  if (images.some((file) => file.size > 10 * MB)) return '이미지는 한 장에 10MB까지 올릴 수 있습니다.'
  if ([...videos, ...files].some((file) => file.size > 50 * MB)) return '동영상과 파일은 하나에 50MB까지 올릴 수 있습니다.'
  return ''
}

async function failureMessage(response: Response) {
  if (response.status === 413) return '첨부한 파일의 전체 크기가 너무 큽니다.'
  if (response.status === 429) return '문의를 너무 많이 보내셨습니다. 한 시간 뒤에 다시 시도해 주세요.'
  if (response.status === 422) {
    const body = await response.json().catch(() => null) as { errors?: { message?: string }[] } | null
    return body?.errors?.[0]?.message ?? '입력한 내용을 확인해 주세요.'
  }
  return '서버에서 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

const sendInquiry = (body: FormData) => fetch(`${base}/api/business-inquiries`, { method: 'POST', body })

/** 랜딩 비즈니스 문의. 로그인 없이 접수하며 최고관리자가 전역 워크스페이스에서 확인한다. */
export function BusinessInquiryForm({ send = sendInquiry }: { /** 스타일 가이드에서는 서버 대신 예시 응답을 넣는다. */ send?: typeof sendInquiry }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState('')
  const [pending, setPending] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const images = useRef(new Map<string, File>())
  const videos = useRef(new Map<string, File>())
  const fileRef = useRef<HTMLInputElement>(null)
  const fileHintId = useId()

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const next: Errors = {}
    if (!name.trim()) next.name = '이름 또는 회사명을 입력해 주세요.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = '답변받을 이메일 주소를 확인해 주세요.'
    if (!title.trim()) next.title = '제목을 입력해 주세요.'
    if (!content) next.content = '내용을 입력해 주세요.'
    setErrors(next)
    const inlineImages = collectInlineImages(content, images.current)
    const inlineVideos = collectInlineVideos(content, videos.current)
    const invalid = uploadError(inlineImages, inlineVideos, files)
    setFailure(invalid)
    if (Object.keys(next).length || invalid) return

    const body = new FormData()
    body.set('name', name.trim())
    body.set('email', email.trim())
    body.set('title', title.trim())
    body.set('content', content)
    inlineImages.forEach((file) => body.append('inlineImages', file))
    inlineVideos.forEach((file) => body.append('inlineVideos', file))
    files.forEach((file) => body.append('multipartFiles', file))
    setPending(true)
    try {
      const response = await send(body)
      if (!response.ok) { setFailure(await failureMessage(response)); return }
      setSentTo(email.trim())
    } catch { setFailure('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    finally { setPending(false) }
  }

  if (sentTo) return <div className="inquiry-form"><Alert variant="success" title="문의를 접수했습니다" role="status">확인한 뒤 {sentTo} 주소로 답해 드리겠습니다.</Alert></div>

  return <form className="inquiry-form" aria-label="비즈니스 문의" onSubmit={(event) => void submit(event)} noValidate>
    <div className="inquiry-form-row">
      <FormField label="이름 또는 회사명" required maxLength={50} autoComplete="name" value={name} error={errors.name} disabled={pending} onChange={(event) => setName(event.target.value)} />
      <FormField label="이메일" type="email" required maxLength={100} autoComplete="email" value={email} error={errors.email} disabled={pending} onChange={(event) => setEmail(event.target.value)} />
    </div>
    <FormField label="제목" required maxLength={100} value={title} error={errors.title} disabled={pending} onChange={(event) => setTitle(event.target.value)} />
    <div className="form-field">
      <span className="form-field-label">내용<span className="form-field-required" aria-hidden="true"> *</span></span>
      <Suspense fallback={<div className="site-categories-loading"><Spinner label="편집기 불러오는 중" /></div>}><RichTextEditor label="내용" initialContent="" disabled={pending} onChange={setContent} onImageAdd={(url, file) => images.current.set(url, file)} onVideoAdd={(url, file) => videos.current.set(url, file)} /></Suspense>
      {errors.content && <p className="inquiry-form-error" role="alert">{errors.content}</p>}
    </div>
    <div className="inquiry-form-files">
      <Button type="button" size="small" variant="secondary" disabled={pending} aria-describedby={fileHintId} onClick={() => fileRef.current?.click()}>파일 첨부</Button>
      <p id={fileHintId} className="form-field-hint">이미지 10MB, 동영상·파일 50MB, 모두 합해 {MAX_FILES}개까지</p>
      <input ref={fileRef} type="file" multiple hidden aria-label="첨부파일" onChange={(event) => { const added = Array.from(event.target.files ?? []); setFiles((current) => [...current, ...added]); event.target.value = '' }} />
      {files.length > 0 && <ul>{files.map((file, index) => <li key={`${file.name}-${index}`}><span>{file.name}</span><button type="button" disabled={pending} aria-label={`${file.name} 첨부 취소`} onClick={() => setFiles((current) => current.filter((_, position) => position !== index))}>삭제</button></li>)}</ul>}
    </div>
    {failure && <Alert variant="danger" title="문의를 보내지 못했습니다">{failure}</Alert>}
    <div className="inquiry-form-actions"><p>입력한 이름과 이메일은 문의에 답하는 데만 사용합니다.</p><Button type="submit" disabled={pending}>{pending ? '보내는 중…' : '문의 보내기'}</Button></div>
  </form>
}
