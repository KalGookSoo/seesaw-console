import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { Spinner } from '../components/Display'
import { FormField } from '../components/FormField'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'
import { useToast } from '../components/ToastContext'
import { useSession } from '../auth/session'
import { collectInlineImages } from '../utils/inlineImages'

// 편집기(tiptap)는 블록을 편집할 때만 불러온다
const ArticleHtmlEditor = lazy(() => import('../components/ArticleHtmlEditor').then((module) => ({ default: module.ArticleHtmlEditor })))

export type StaticContentArticle = { id: string; title: string; content: string | null; fixedOrder: number | null; lastModifiedDate?: string | null }

const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
const TITLE_MAX = 30

class RequestError extends Error {
  constructor(message: string, readonly status?: number) { super(message) }
}

function message(status: number, action: string) {
  if (status === 403) return `${action} 권한이 없습니다.`
  if (status === 404) return '카테고리나 게시글을 찾을 수 없습니다. 목록을 새로 고쳐 주세요.'
  if (status === 400 || status === 422) return '입력한 내용을 확인해 주세요. 제목은 1~30자, 본문은 비울 수 없습니다.'
  if (status === 413) return '이미지 용량이 너무 큽니다.'
  return '서버에서 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

export function StaticContentArticles({ siteId, categoryId }: { siteId: string; categoryId: string }) {
  const [articles, setArticles] = useState<StaticContentArticle[] | null>(null)
  const [order, setOrder] = useState<string[]>([])
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [editing, setEditing] = useState<StaticContentArticle | 'new' | null>(null)
  const [deleting, setDeleting] = useState<StaticContentArticle | null>(null)
  const [pending, setPending] = useState(false)
  const { setUser } = useSession()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const path = `${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/categories/${encodeURIComponent(categoryId)}/articles`

  async function call(url: string, init: RequestInit, action: string) {
    const response = await fetch(url, { ...init, credentials: 'include', signal: AbortSignal.timeout(30000), headers: { 'X-Seesaw-Client': 'backoffice', ...init.headers } })
      .catch((cause: unknown) => { throw new RequestError(cause instanceof Error && cause.name === 'TimeoutError' ? '요청 시간이 초과되었습니다. 반영 여부를 확인한 후 다시 시도해 주세요.' : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') })
    if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); throw new RequestError('다시 로그인해 주세요.', 401) }
    if (!response.ok) throw new RequestError(message(response.status, action), response.status)
    return response
  }

  function apply(list: StaticContentArticle[]) {
    setArticles(list)
    setOrder(list.map((article) => article.id))
  }

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setError('')
      try {
        const response = await fetch(path, { credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice' }, signal: controller.signal })
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(response.status === 404 ? '정적 컨텐츠(페이지) 유형의 카테고리가 아니거나 찾을 수 없습니다. 기본 정보에서 유형을 저장했는지 확인해 주세요.' : message(response.status, '페이지를 조회할')); return }
        const result = await response.json() as { articles?: StaticContentArticle[] }
        if (!Array.isArray(result.articles)) { setError('페이지 응답을 확인할 수 없습니다.'); return }
        if (!controller.signal.aborted) apply(result.articles)
      } catch { if (!controller.signal.aborted) setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    }
    void load()
    return () => controller.abort()
  }, [path, attempt, navigate, setUser])

  const byId = new Map((articles ?? []).map((article) => [article.id, article]))
  const ordered = order.map((id) => byId.get(id)).filter((article): article is StaticContentArticle => Boolean(article))
  const orderChanged = articles !== null && order.some((id, index) => articles[index]?.id !== id)

  function move(index: number, offset: -1 | 1) {
    const target = index + offset
    if (target < 0 || target >= order.length) return
    const next = [...order]
    ;[next[index], next[target]] = [next[target], next[index]]
    setOrder(next)
  }

  async function saveOrder() {
    setPending(true)
    try {
      const response = await call(`${path}/order`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ articleIds: order }) }, '순서를 바꿀')
      apply((await response.json() as { articles: StaticContentArticle[] }).articles)
      showToast({ variant: 'success', title: '순서를 저장했습니다.' })
    } catch (cause) {
      showToast({ variant: 'danger', title: '순서를 저장하지 못했습니다.', description: cause instanceof Error ? cause.message : undefined })
      if (cause instanceof RequestError && (cause.status === 400 || cause.status === 404)) setAttempt((value) => value + 1)
    } finally { setPending(false) }
  }

  async function save(title: string, content: string, images: File[]) {
    const form = new FormData()
    form.append('type', 'HTML')
    form.append('title', title)
    form.append('content', content)
    images.forEach((file) => form.append('inlineImages', file))
    const target = editing === 'new' || !editing ? path : `${path}/${encodeURIComponent(editing.id)}`
    await call(target, { method: 'POST', body: form }, editing === 'new' ? '블록을 추가할' : '블록을 수정할')
    showToast({ variant: 'success', title: editing === 'new' ? '블록을 추가했습니다.' : '블록을 저장했습니다.' })
    setEditing(null)
    setAttempt((value) => value + 1)
  }

  async function remove() {
    if (!deleting) return
    setPending(true)
    try {
      await call(`${path}/${encodeURIComponent(deleting.id)}`, { method: 'DELETE' }, '블록을 삭제할')
      showToast({ variant: 'success', title: '블록을 삭제했습니다.' })
      setDeleting(null)
      setAttempt((value) => value + 1)
    } catch (cause) {
      showToast({ variant: 'danger', title: '블록을 삭제하지 못했습니다.', description: cause instanceof Error ? cause.message : undefined })
    } finally { setPending(false) }
  }

  if (error) return <Alert variant="danger" title="페이지 구성을 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button>}>{error}</Alert>
  if (articles === null) return <div className="site-categories-loading" role="status"><Spinner label="페이지 구성 불러오는 중" /><span>페이지 구성을 불러오는 중입니다.</span></div>

  return <div className="static-content">
    <div className="static-content-heading">
      <p>이 카테고리의 게시글이 아래 순서대로 이어져 한 페이지로 보입니다.</p>
      <div className="static-content-actions">
        {orderChanged && <Button size="small" variant="secondary" disabled={pending} onClick={() => setOrder(articles.map((article) => article.id))}>순서 되돌리기</Button>}
        {orderChanged && <Button size="small" disabled={pending} onClick={() => void saveOrder()}>{pending ? '저장 중…' : '순서 저장'}</Button>}
        <Button size="small" variant={orderChanged ? 'secondary' : 'primary'} disabled={pending || orderChanged} onClick={() => setEditing('new')}>블록 추가</Button>
      </div>
    </div>
    {ordered.length === 0 ? <div className="static-content-empty"><strong>아직 블록이 없습니다.</strong><p>블록 추가로 첫 내용을 작성해 주세요.</p></div> : <ol className="static-content-list">
      {ordered.map((article, index) => <li key={article.id} className="static-content-item">
        <span className="static-content-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div className="static-content-summary"><strong>{article.title}</strong><span>{(article.content ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || '(이미지만 있는 블록)'}</span></div>
        <div className="static-content-item-actions">
          <Button size="small" variant="secondary" iconOnly aria-label={`${article.title} 위로`} disabled={pending || index === 0} onClick={() => move(index, -1)}>↑</Button>
          <Button size="small" variant="secondary" iconOnly aria-label={`${article.title} 아래로`} disabled={pending || index === ordered.length - 1} onClick={() => move(index, 1)}>↓</Button>
          <Button size="small" variant="secondary" disabled={pending || orderChanged} onClick={() => setEditing(article)}>편집</Button>
          <Button size="small" variant="outline-danger" disabled={pending || orderChanged} onClick={() => setDeleting(article)}>삭제</Button>
        </div>
      </li>)}
    </ol>}
    {orderChanged && <p className="static-content-hint" role="status">순서를 바꿨습니다. 순서 저장을 눌러야 사이트에 반영됩니다.</p>}

    <Modal open={editing !== null} onOpenChange={(open) => { if (!open) setEditing(null) }}>
      {editing !== null && <ModalContent size="large" onInteractOutside={(event) => event.preventDefault()}>
        <ModalTitle>{editing === 'new' ? '블록 추가' : '블록 편집'}</ModalTitle>
        <ModalDescription>제목은 콘솔에서 블록을 구분하는 이름이고, 사이트에는 본문만 보입니다.</ModalDescription>
        <ArticleForm key={editing === 'new' ? 'new' : editing.id} article={editing === 'new' ? null : editing} onCancel={() => setEditing(null)} onSave={save} />
      </ModalContent>}
    </Modal>

    <Modal open={deleting !== null} onOpenChange={(open) => { if (!open && !pending) setDeleting(null) }}>
      {deleting && <ModalContent size="small">
        <ModalTitle>블록을 삭제할까요?</ModalTitle>
        <ModalDescription>‘{deleting.title}’ 블록과 본문 이미지가 삭제되고 되돌릴 수 없습니다.</ModalDescription>
        <div className="static-content-modal-actions"><Button size="small" variant="secondary" disabled={pending} onClick={() => setDeleting(null)}>취소</Button><Button size="small" variant="danger" disabled={pending} onClick={() => void remove()}>{pending ? '삭제 중…' : '삭제'}</Button></div>
      </ModalContent>}
    </Modal>
  </div>
}

function ArticleForm({ article, onCancel, onSave }: { article: StaticContentArticle | null; onCancel: () => void; onSave: (title: string, content: string, images: File[]) => Promise<void> }) {
  const [title, setTitle] = useState(article?.title ?? '')
  const [content, setContent] = useState(article?.content ?? '')
  const [images] = useState(() => new Map<string, File>())
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const titleError = !title.trim() ? '제목을 입력해 주세요.' : title.trim().length > TITLE_MAX ? `제목은 ${TITLE_MAX}자까지 입력할 수 있습니다.` : undefined
  const contentError = !content.trim() ? '본문을 입력해 주세요.' : undefined
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (titleError || contentError || pending) return
    setPending(true)
    setError('')
    try {
      await onSave(title.trim(), content, collectInlineImages(content, images))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '저장하지 못했습니다.')
      setPending(false)
    }
  }
  return <form className="static-content-form" onSubmit={(event) => void submit(event)} noValidate>
    {error && <Alert variant="danger" title="저장하지 못했습니다">{error}</Alert>}
    <FormField label="블록 이름" required maxLength={TITLE_MAX} disabled={pending} value={title} error={submitted ? titleError : undefined} hint={`${title.trim().length}/${TITLE_MAX}자`} onChange={(event) => setTitle(event.target.value)} />
    <div>
      <span className="form-field-label">본문<span className="form-field-required" aria-hidden="true"> *</span></span>
      <Suspense fallback={<div className="site-categories-loading" role="status"><Spinner label="편집기 불러오는 중" /><span>편집기를 불러오는 중입니다.</span></div>}><ArticleHtmlEditor label="본문" initialContent={article?.content ?? ''} disabled={pending} onChange={setContent} onImageAdd={(url, file) => images.set(url, file)} /></Suspense>
      {submitted && contentError && <p className="static-content-error" role="alert">{contentError}</p>}
    </div>
    <div className="static-content-modal-actions"><Button size="small" variant="secondary" disabled={pending} onClick={onCancel}>취소</Button><Button size="small" type="submit" disabled={pending}>{pending ? '저장 중…' : '저장'}</Button></div>
  </form>
}
