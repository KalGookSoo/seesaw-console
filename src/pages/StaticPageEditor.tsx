import { useCallback, useEffect, useRef, useState } from 'react'
import type { Editor, JSONContent } from '@tiptap/core'
import { Link, useNavigate } from 'react-router'
import { useSession } from '../auth/session'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { Spinner } from '../components/Display'
import { FormField } from '../components/FormField'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'
import { Textarea } from '../components/Textarea'
import { useToast } from '../components/ToastContext'
import { deleteStaticPage, getStaticPage, publishStaticPage, saveStaticPageDraft, unpublishStaticPage, updateStaticPage, uploadSiteImages, UnauthorizedError } from '../staticPage/api'
import type { StaticPage } from '../staticPage/api'
import { BlockEditor } from '../staticPage/editor/BlockEditor'
import { toPublishHtml } from '../staticPage/editor/html'
import { formatDateTime, SLUG_PATTERN } from '../staticPage/format'
import { StatusBadge } from './SiteStaticPages'

const AUTOSAVE_DELAY = 3000
const EMPTY_DOCUMENT: JSONContent = { type: 'doc', content: [] }
type SaveState = { kind: 'saved'; at: Date | null } | { kind: 'dirty' } | { kind: 'saving' } | { kind: 'error'; message: string }

function parseDocument(json: string | null): JSONContent {
  if (!json) return EMPTY_DOCUMENT
  try {
    const parsed = JSON.parse(json) as JSONContent
    return parsed?.type === 'doc' ? parsed : EMPTY_DOCUMENT
  } catch { return EMPTY_DOCUMENT }
}

function SettingsModal({ page, open, onOpenChange, onSave }: { page: StaticPage; open: boolean; onOpenChange: (open: boolean) => void; onSave: (settings: { title: string; slug: string; metaDescription: string | null; ogImageUrl: string | null }) => Promise<void> }) {
  const [title, setTitle] = useState(page.title)
  const [slug, setSlug] = useState(page.slug)
  const [metaDescription, setMetaDescription] = useState(page.metaDescription ?? '')
  const [ogImageUrl, setOgImageUrl] = useState(page.ogImageUrl ?? '')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const ogValid = ogImageUrl.trim() === '' || /^(https:\/\/\S+|\/api\/attachments\/[0-9a-fA-F-]{36})$/.test(ogImageUrl.trim())
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!title.trim() || !SLUG_PATTERN.test(slug) || !ogValid || pending) return
    setPending(true); setError('')
    try { await onSave({ title: title.trim(), slug, metaDescription: metaDescription.trim() || null, ogImageUrl: ogImageUrl.trim() || null }); onOpenChange(false) }
    catch (cause) { setError(cause instanceof Error ? cause.message : '설정을 저장하지 못했습니다.') }
    finally { setPending(false) }
  }
  return <Modal open={open} onOpenChange={(next) => { if (!pending) onOpenChange(next) }}>
    <ModalContent size="medium">
      <ModalTitle>페이지 설정</ModalTitle>
      <ModalDescription>제목, 주소와 검색엔진·공유에 쓰는 정보를 정합니다.</ModalDescription>
      <form className="modal-body sp-create-form" onSubmit={(event) => void submit(event)} noValidate>
        <FormField label="제목" required maxLength={255} value={title} disabled={pending} error={submitted && !title.trim() ? '제목을 입력해 주세요.' : undefined} onChange={(event) => setTitle(event.target.value)} />
        <FormField label="페이지 주소" required maxLength={100} value={slug} disabled={pending} hint="주소를 바꾸면 기존 주소로는 열리지 않습니다." error={submitted && !SLUG_PATTERN.test(slug) ? '영문 소문자, 숫자, 하이픈(-)으로 입력해 주세요.' : undefined} onChange={(event) => setSlug(event.target.value.toLowerCase())} />
        <div><label className="form-field-label" htmlFor="sp-meta-description">검색엔진 설명</label><Textarea id="sp-meta-description" rows={3} maxLength={300} disabled={pending} value={metaDescription} onChange={(event) => setMetaDescription(event.target.value)} /></div>
        <FormField label="공유 이미지 URL" maxLength={500} value={ogImageUrl} disabled={pending} hint="https 주소 또는 올린 이미지 주소(/api/attachments/…)" error={submitted && !ogValid ? 'https 주소나 올린 이미지 주소를 입력해 주세요.' : undefined} onChange={(event) => setOgImageUrl(event.target.value)} />
        {error && <Alert variant="danger" title="설정을 저장하지 못했습니다">{error}</Alert>}
        <div className="modal-actions"><Button size="small" variant="secondary" disabled={pending} onClick={() => onOpenChange(false)}>취소</Button><Button size="small" type="submit" disabled={pending}>{pending ? '저장 중…' : '설정 저장'}</Button></div>
      </form>
    </ModalContent>
  </Modal>
}

function ConfirmModal({ open, title, description, confirmLabel, danger, onOpenChange, onConfirm }: { open: boolean; title: string; description: string; confirmLabel: string; danger?: boolean; onOpenChange: (open: boolean) => void; onConfirm: () => void }) {
  return <Modal open={open} onOpenChange={onOpenChange}><ModalContent size="small"><ModalTitle>{title}</ModalTitle><ModalDescription>{description}</ModalDescription>
    <div className="modal-actions"><Button size="small" variant="secondary" onClick={() => onOpenChange(false)}>취소</Button><Button size="small" variant={danger ? 'danger' : 'primary'} onClick={() => { onOpenChange(false); onConfirm() }}>{confirmLabel}</Button></div>
  </ModalContent></Modal>
}

export function StaticPageEditor({ siteId, pageId }: { siteId: string; pageId: string }) {
  const [page, setPage] = useState<StaticPage | null>(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [saveState, setSaveState] = useState<SaveState>({ kind: 'saved', at: null })
  const [busy, setBusy] = useState<'' | 'publish' | 'unpublish' | 'delete'>('')
  const [modal, setModal] = useState<'' | 'settings' | 'reset' | 'unpublish' | 'delete'>('')
  const editorRef = useRef<Editor | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const saving = useRef<Promise<void> | null>(null)
  const dirty = useRef(false)
  const { setUser } = useSession()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const listPath = `/workspace/sites/${encodeURIComponent(siteId)}/pages`
  const unauthorized = useCallback(() => { setUser(null); navigate('/sign-in', { replace: true }) }, [navigate, setUser])

  useEffect(() => {
    let active = true
    getStaticPage(siteId, pageId).then((loaded) => { if (active) setPage(loaded) }).catch((cause: unknown) => {
      if (!active) return
      if (cause instanceof UnauthorizedError) unauthorized()
      else setLoadError(cause instanceof Error ? cause.message : '페이지를 불러오지 못했습니다.')
    })
    return () => { active = false }
  }, [siteId, pageId, attempt, unauthorized])

  /** 편집 중인 문서를 임시저장한다. 저장이 겹치면 앞 저장이 끝난 뒤 한 번 더 저장한다. */
  const saveDraft = useCallback(async (): Promise<boolean> => {
    window.clearTimeout(timer.current)
    const editor = editorRef.current
    if (!editor) return false
    if (saving.current) await saving.current
    if (!dirty.current) return true
    dirty.current = false
    setSaveState({ kind: 'saving' })
    let ok = true
    saving.current = saveStaticPageDraft(siteId, pageId, JSON.stringify(editor.getJSON()))
      .then((saved) => { setPage(saved); if (!dirty.current) setSaveState({ kind: 'saved', at: new Date() }) })
      .catch((cause: unknown) => {
        ok = false
        dirty.current = true
        if (cause instanceof UnauthorizedError) { unauthorized(); return }
        setSaveState({ kind: 'error', message: cause instanceof Error ? cause.message : '임시저장하지 못했습니다.' })
      })
      .finally(() => { saving.current = null })
    await saving.current
    return ok
  }, [siteId, pageId, unauthorized])

  const handleChange = useCallback(() => {
    dirty.current = true
    setSaveState({ kind: 'dirty' })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => { void saveDraft() }, AUTOSAVE_DELAY)
  }, [saveDraft])
  const handleReady = useCallback((editor: Editor) => { editorRef.current = editor }, [])

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty.current) event.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => { window.removeEventListener('beforeunload', warn); window.clearTimeout(timer.current) }
  }, [])

  async function publish() {
    const editor = editorRef.current
    if (!editor || busy) return
    setBusy('publish')
    try {
      const published = await publishStaticPage(siteId, pageId, { json: JSON.stringify(editor.getJSON()), html: toPublishHtml(editor.getHTML()) })
      dirty.current = false
      window.clearTimeout(timer.current)
      setPage(published)
      setSaveState({ kind: 'saved', at: new Date() })
      showToast({ variant: 'success', title: '페이지를 게시했습니다.' })
    } catch (cause) {
      if (cause instanceof UnauthorizedError) { unauthorized(); return }
      showToast({ variant: 'danger', title: '게시하지 못했습니다.', description: cause instanceof Error ? cause.message : undefined })
    } finally { setBusy('') }
  }

  async function unpublish() {
    setBusy('unpublish')
    try { setPage(await unpublishStaticPage(siteId, pageId)); showToast({ variant: 'success', title: '게시를 취소했습니다.', description: '웹앱에서 더 이상 열리지 않습니다.' }) }
    catch (cause) {
      if (cause instanceof UnauthorizedError) { unauthorized(); return }
      showToast({ variant: 'danger', title: '게시를 취소하지 못했습니다.', description: cause instanceof Error ? cause.message : undefined })
    } finally { setBusy('') }
  }

  async function remove() {
    setBusy('delete')
    try { dirty.current = false; await deleteStaticPage(siteId, pageId); navigate(listPath) }
    catch (cause) {
      if (cause instanceof UnauthorizedError) { unauthorized(); return }
      showToast({ variant: 'danger', title: '페이지를 삭제하지 못했습니다.', description: cause instanceof Error ? cause.message : undefined })
      setBusy('')
    }
  }

  /** 편집 초기화: 마지막 게시본으로 되돌린다. 되돌리기(Ctrl+Z)로 취소할 수 있다. */
  function resetToPublished() {
    const editor = editorRef.current
    if (!editor || !page?.publishedJson) return
    editor.commands.setContent(parseDocument(page.publishedJson), { emitUpdate: true })
  }

  if (loadError) return <div className="account-detail-state" role="alert"><h2>페이지를 열 수 없습니다</h2><p>{loadError}</p><div className="sp-row"><Button size="small" variant="secondary" onClick={() => { setLoadError(''); setAttempt((value) => value + 1) }}>다시 시도</Button><Link className="button button--small button--secondary" to={listPath}>목록으로</Link></div></div>
  if (!page) return <div className="site-categories-loading" role="status"><Spinner label="페이지 불러오는 중" /><span>페이지를 불러오는 중입니다.</span></div>
  const saveText = saveState.kind === 'saving' ? '저장 중…' : saveState.kind === 'dirty' ? '변경 사항 있음' : saveState.kind === 'error' ? `저장 실패: ${saveState.message}` : saveState.at ? `${saveState.at.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}에 임시저장됨` : '임시저장본'
  return <div className="sp-page">
    <div className="ws-breadcrumb"><Link to={listPath}>페이지 관리</Link> <span>/</span> {page.title}</div>
    <div className="sp-page-header">
      <div className="sp-page-heading"><h2>{page.title}</h2><div className="sp-page-meta"><StatusBadge status={page.status} /><code className="text-code">/{page.slug}</code><span>최근 게시 {formatDateTime(page.publishedAt)}</span><span className={`sp-save-state sp-save-state--${saveState.kind}`} role="status">{saveText}</span></div></div>
      <div className="sp-page-actions">
        <Button size="small" variant="secondary" onClick={() => setModal('settings')}>페이지 설정</Button>
        <Button size="small" variant="secondary" disabled={!page.publishedJson} title={page.publishedJson ? undefined : '게시한 적이 없어 되돌릴 게시본이 없습니다.'} onClick={() => setModal('reset')}>편집 초기화</Button>
        <Button size="small" variant="secondary" disabled={saveState.kind === 'saving'} onClick={() => { dirty.current = true; void saveDraft() }}>임시저장</Button>
        {page.status === 'PUBLISHED' && <Button size="small" variant="outline" disabled={Boolean(busy)} onClick={() => setModal('unpublish')}>{busy === 'unpublish' ? '처리 중…' : '게시 취소'}</Button>}
        <Button size="small" disabled={Boolean(busy)} onClick={() => void publish()}>{busy === 'publish' ? '게시 중…' : page.status === 'PUBLISHED' ? '변경 사항 게시' : '게시'}</Button>
      </div>
    </div>
    <BlockEditor content={parseDocument(page.draftJson)} upload={(files, onProgress) => uploadSiteImages(siteId, files, onProgress)} onReady={handleReady} onChange={handleChange} />
    <div className="sp-danger-zone"><Button size="small" variant="outline-danger" disabled={Boolean(busy)} onClick={() => setModal('delete')}>페이지 삭제</Button></div>
    {modal === 'settings' && <SettingsModal page={page} open onOpenChange={(open) => { if (!open) setModal('') }} onSave={async (settings) => {
      try { setPage(await updateStaticPage(siteId, pageId, settings)); showToast({ variant: 'success', title: '페이지 설정을 저장했습니다.' }) }
      catch (cause) { if (cause instanceof UnauthorizedError) unauthorized(); throw cause }
    }} />}
    <ConfirmModal open={modal === 'reset'} onOpenChange={(open) => { if (!open) setModal('') }} title="편집 초기화" description="편집 중인 내용을 마지막 게시본으로 되돌립니다. 되돌리기로 다시 가져올 수 있습니다." confirmLabel="게시본으로 되돌리기" onConfirm={resetToPublished} />
    <ConfirmModal open={modal === 'unpublish'} onOpenChange={(open) => { if (!open) setModal('') }} title="게시 취소" description="웹앱에서 이 페이지가 더 이상 열리지 않습니다. 편집 내용과 게시본은 남아 있어 다시 게시할 수 있습니다." confirmLabel="게시 취소" onConfirm={() => void unpublish()} />
    <ConfirmModal open={modal === 'delete'} danger onOpenChange={(open) => { if (!open) setModal('') }} title="페이지 삭제" description={`'${page.title}' 페이지를 삭제합니다. 연결한 카테고리는 남고 연결만 해제됩니다. 삭제한 페이지는 되살릴 수 없습니다.`} confirmLabel="삭제" onConfirm={() => void remove()} />
  </div>
}
