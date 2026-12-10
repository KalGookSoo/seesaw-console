import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useSession } from '../auth/session'
import { Alert } from '../components/Alert'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { DataTable } from '../components/DataTable'
import type { DataTableColumn } from '../components/DataTable'
import { FormField } from '../components/FormField'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'
import { createStaticPage, listStaticPages, UnauthorizedError } from '../staticPage/api'
import type { StaticPageSummary } from '../staticPage/api'
import { pageTemplates } from '../staticPage/editor/catalog'
import { formatDateTime, SLUG_PATTERN } from '../staticPage/format'
import '../staticPage/editor/editor.css'

export function StatusBadge({ status }: { status: StaticPageSummary['status'] }) {
  return status === 'PUBLISHED' ? <Badge variant="success" dot>게시됨</Badge> : <Badge variant="neutral" dot>미게시</Badge>
}

function CreatePageModal({ siteId, open, onOpenChange, onUnauthorized }: { siteId: string; open: boolean; onOpenChange: (open: boolean) => void; onUnauthorized: () => void }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [template, setTemplate] = useState(pageTemplates[0].id)
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const titleError = submitted && !title.trim() ? '제목을 입력해 주세요.' : undefined
  const slugError = submitted && !SLUG_PATTERN.test(slug) ? '영문 소문자, 숫자, 하이픈(-)으로 입력해 주세요.' : undefined
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!title.trim() || !SLUG_PATTERN.test(slug) || pending) return
    setPending(true); setError('')
    try {
      const document = pageTemplates.find((item) => item.id === template)!.document()
      const page = await createStaticPage(siteId, { title: title.trim(), slug, draftJson: JSON.stringify(document) })
      navigate(`/workspace/sites/${encodeURIComponent(siteId)}/pages/${encodeURIComponent(page.id)}`)
    } catch (cause) {
      if (cause instanceof UnauthorizedError) { onUnauthorized(); return }
      setError(cause instanceof Error ? cause.message : '페이지를 만들지 못했습니다.')
    } finally { setPending(false) }
  }
  return <Modal open={open} onOpenChange={(next) => { if (!pending) onOpenChange(next) }}>
    <ModalContent size="medium">
      <ModalTitle>페이지 추가</ModalTitle>
      <ModalDescription>제목과 주소를 정하고 시작할 구성을 고르세요. 만든 뒤 편집 화면에서 블록을 바꿀 수 있습니다.</ModalDescription>
      <form className="modal-body sp-create-form" onSubmit={(event) => void submit(event)} noValidate>
        <FormField label="제목" required maxLength={255} value={title} error={titleError} disabled={pending} onChange={(event) => setTitle(event.target.value)} />
        <FormField label="페이지 주소" required maxLength={100} value={slug} error={slugError} disabled={pending} hint="예: about, notice-2026 (사이트 안에서 겹치지 않게)" onChange={(event) => setSlug(event.target.value.toLowerCase())} />
        <fieldset className="sp-template-picker"><legend className="form-field-label">템플릿</legend>
          {pageTemplates.map((item) => <label key={item.id} className={`sp-template${template === item.id ? ' is-selected' : ''}`}><input type="radio" className="input-choice" name="template" value={item.id} checked={template === item.id} disabled={pending} onChange={() => setTemplate(item.id)} /><span><strong>{item.label}</strong><small>{item.description}</small></span></label>)}
        </fieldset>
        {error && <Alert variant="danger" title="페이지를 만들지 못했습니다">{error}</Alert>}
        <div className="modal-actions"><Button size="small" variant="secondary" disabled={pending} onClick={() => onOpenChange(false)}>취소</Button><Button size="small" type="submit" disabled={pending}>{pending ? '만드는 중…' : '페이지 만들기'}</Button></div>
      </form>
    </ModalContent>
  </Modal>
}

export function SiteStaticPages({ siteId, siteName }: { siteId: string; siteName: string }) {
  const [pages, setPages] = useState<StaticPageSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const { setUser } = useSession()
  const navigate = useNavigate()
  const unauthorized = useCallback(() => { setUser(null); navigate('/sign-in', { replace: true }) }, [navigate, setUser])
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setPages(await listStaticPages(siteId)) }
    catch (cause) {
      if (cause instanceof UnauthorizedError) { unauthorized(); return }
      setError(cause instanceof Error ? cause.message : '페이지 목록을 불러오지 못했습니다.')
    } finally { setLoading(false) }
  }, [siteId, unauthorized])
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load() }, [load])
  const editPath = (page: StaticPageSummary) => `/workspace/sites/${encodeURIComponent(siteId)}/pages/${encodeURIComponent(page.id)}`
  const columns: DataTableColumn<StaticPageSummary>[] = [
    { key: 'title', label: '제목', render: (page) => <Link className="text-link" to={editPath(page)}>{page.title}</Link> },
    { key: 'slug', label: '주소', render: (page) => <code className="text-code">/{page.slug}</code> },
    { key: 'status', label: '상태', render: (page) => <StatusBadge status={page.status} /> },
    { key: 'publishedAt', label: '최근 게시일', render: (page) => formatDateTime(page.publishedAt) },
    { key: 'actions', label: '관리', align: 'end', render: (page) => <Button size="small" variant="secondary" onClick={() => navigate(editPath(page))}>편집</Button> },
  ]
  return <div className="site-static-pages">
    <div className="ws-page-heading"><div><p className="ws-eyebrow">STATIC PAGES</p><h2>페이지 관리</h2><p>{siteName}의 소개·안내 페이지를 블록으로 만들고 게시합니다. 게시한 페이지는 카테고리 관리에서 페이지 유형 카테고리에 연결합니다.</p></div><Button size="small" onClick={() => setCreateOpen(true)}>페이지 추가</Button></div>
    {error && !loading ? <Alert variant="danger" title="페이지 목록을 불러오지 못했습니다" action={<Button size="small" variant="secondary" onClick={() => void load()}>다시 시도</Button>}>{error}</Alert>
      : <DataTable caption="정적 페이지 목록" columns={columns} rows={pages} getRowKey={(page) => page.id} loading={loading} emptyTitle="아직 만든 페이지가 없습니다." emptyDescription="페이지 추가를 눌러 템플릿으로 시작해 보세요." />}
    {createOpen && <CreatePageModal siteId={siteId} open={createOpen} onOpenChange={setCreateOpen} onUnauthorized={unauthorized} />}
  </div>
}
