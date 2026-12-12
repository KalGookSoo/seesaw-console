import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { Spinner } from '../components/Display'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'
import { Offcanvas, OffcanvasContent, OffcanvasDescription, OffcanvasTitle } from '../components/Offcanvas'
import { useToast } from '../components/ToastContext'
import { useSession } from '../auth/session'
import { collectInlineImages } from '../utils/inlineImages'
import type { BlockKind, BlockModel } from '../staticContent/blocks'
import { blockInfo, blockToHtml, defaultBlock, htmlToBlock, LIMITS, toDisplayHtml, toStoredHtml, validateBlock } from '../staticContent/blocks'
import type { PageOption } from '../staticContent/BlockProperties'
import { BlockProperties } from '../staticContent/BlockProperties'
import { BlockInserter } from '../staticContent/BlockInserter'
import { enhanceMapBlocks } from '../staticContent/naver-map-blocks'
import { BlockErrorBoundary } from '../staticContent/BlockErrorBoundary'
import '../staticContent/ss-blocks.css'

// 편집기(tiptap)는 글·표 블록을 고칠 때만 불러온다
const RichTextEditor = lazy(() => import('../staticContent/RichTextEditor').then((module) => ({ default: module.RichTextEditor })))

export type StaticContentArticle = { id: string; title: string; content: string | null; fixedOrder: number | null; type?: string; lastModifiedDate?: string | null }
type Draft = { id: string; title: string; block: BlockModel; dirty: boolean }

const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
const defaultMapsClientId: string | undefined = import.meta.env.VITE_NAVER_MAPS_CLIENT_ID

class RequestError extends Error {
  constructor(message: string, readonly status?: number) { super(message) }
}

function message(status: number, action: string) {
  if (status === 403) return `${action} 권한이 없습니다.`
  if (status === 404) return '카테고리나 블록을 찾을 수 없습니다. 화면을 새로 고쳐 주세요.'
  if (status === 400 || status === 422) return '입력한 내용을 확인해 주세요. 블록 이름은 1~30자입니다.'
  if (status === 413) return '이미지 용량이 너무 큽니다.'
  return '서버에서 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

const toBlock = (article: StaticContentArticle) => htmlToBlock(toDisplayHtml(article.content ?? '', base))
// 예전에 만든 게시글은 제목이 null일 수 있어 화면에서 쓰기 전에 빈 문자열로 맞춘다
const normalize = (list: StaticContentArticle[]): StaticContentArticle[] => list.map((article) => ({ ...article, title: article.title ?? '' }))
const draftOf = (article: StaticContentArticle): Draft => ({ id: article.id, title: article.title, block: toBlock(article), dirty: false })

/** send와 mapsClientId는 스타일 가이드처럼 서버와 외부 지도를 쓰지 않는 화면에서만 바꾼다. */
export function StaticContentArticles({ siteId, categoryId, pages = [], send = fetch, mapsClientId = defaultMapsClientId }: { siteId: string; categoryId: string; pages?: PageOption[]; send?: typeof fetch; mapsClientId?: string }) {
  const [articles, setArticles] = useState<StaticContentArticle[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saveError, setSaveError] = useState('')
  const [deleting, setDeleting] = useState<StaticContentArticle | null>(null)
  const [pending, setPending] = useState(false)
  const [device, setDevice] = useState<'mobile' | 'pc'>('pc')
  const [revision, setRevision] = useState(0)
  const [showHelp, setShowHelp] = useState(true)
  const [panelOpen, setPanelOpen] = useState(false)
  const images = useRef(new Map<string, File>())
  const { setUser } = useSession()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const path = `${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/categories/${encodeURIComponent(categoryId)}/articles`

  async function call(url: string, init: RequestInit, action: string) {
    const response = await send(url, { ...init, credentials: 'include', signal: AbortSignal.timeout(30000), headers: { 'X-Seesaw-Client': 'backoffice', ...init.headers } })
      .catch((cause: unknown) => { throw new RequestError(cause instanceof Error && cause.name === 'TimeoutError' ? '요청 시간이 초과되었습니다. 반영 여부를 확인한 후 다시 시도해 주세요.' : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') })
    if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); throw new RequestError('다시 로그인해 주세요.', 401) }
    if (!response.ok) throw new RequestError(message(response.status, action), response.status)
    return response
  }

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setError('')
      try {
        const response = await send(path, { credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice' }, signal: controller.signal })
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(response.status === 404 ? '정적 컨텐츠(페이지) 유형의 카테고리가 아니거나 찾을 수 없습니다. 기본 정보에서 유형을 저장했는지 확인해 주세요.' : message(response.status, '페이지를 조회할')); return }
        const result = await response.json() as { articles?: StaticContentArticle[] }
        if (!Array.isArray(result.articles)) { setError('페이지 응답을 확인할 수 없습니다.'); return }
        if (!controller.signal.aborted) setArticles(normalize(result.articles))
      } catch { if (!controller.signal.aborted) setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    }
    void load()
    return () => controller.abort()
  }, [path, send, attempt, navigate, setUser])

  async function reload(selectId?: string | null) {
    const response = await call(path, { method: 'GET' }, '페이지를 조회할')
    const list = normalize((await response.json() as { articles: StaticContentArticle[] }).articles)
    setArticles(list)
    const selected = selectId === undefined ? draft?.id : selectId
    const article = list.find((item) => item.id === selected)
    setDraft(article ? draftOf(article) : null)
    setSaveError('')
    return list
  }

  async function guard(action: string, work: () => Promise<void>) {
    setPending(true)
    try { await work() } catch (cause) {
      showToast({ variant: 'danger', title: `${action}하지 못했습니다.`, description: cause instanceof Error ? cause.message : undefined })
      if (cause instanceof RequestError && (cause.status === 400 || cause.status === 404)) setAttempt((value) => value + 1)
    } finally { setPending(false) }
  }

  async function putOrder(ids: string[]) {
    const response = await call(`${path}/order`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ articleIds: ids }) }, '순서를 바꿀')
    setArticles(normalize((await response.json() as { articles: StaticContentArticle[] }).articles))
  }

  function form(title: string, block: BlockModel, content: string, files: File[]) {
    const body = new FormData()
    body.append('type', blockInfo[block.kind].articleType)
    body.append('title', title)
    body.append('content', content)
    files.forEach((file) => body.append('inlineImages', file))
    return body
  }

  /** 새 블록을 position 자리에 넣는다. 맨 아래가 아니면 순서도 바로 저장한다. */
  async function create(title: string, block: BlockModel, content: string, files: File[], position: number) {
    const response = await call(path, { method: 'POST', body: form(title, block, content, files) }, '블록을 추가할')
    const created = (await response.json() as { article: StaticContentArticle }).article
    const list = await reload(null)
    const ids = list.map((item) => item.id).filter((id) => id !== created.id)
    if (position < ids.length) {
      ids.splice(Math.max(0, position), 0, created.id)
      await putOrder(ids)
    }
    const fresh = list.find((item) => item.id === created.id) ?? created
    const next = draftOf(fresh)
    setDraft(next)
    setPanelOpen(next.block.kind !== 'text' && next.block.kind !== 'table')
  }

  function blocked() {
    if (!draft?.dirty) return false
    showToast({ variant: 'warning', title: '저장하지 않은 변경이 있습니다.', description: '저장하거나 변경 취소를 누른 뒤 진행해 주세요.' })
    return true
  }

  function select(article: StaticContentArticle) {
    if (draft?.id === article.id || blocked()) return
    const next = draftOf(article)
    setDraft(next)
    setSaveError('')
    setPanelOpen(next.block.kind !== 'text' && next.block.kind !== 'table')
  }

  function add(kind: BlockKind, position: number) {
    if (blocked() || !articles) return
    const count = articles.filter((article) => toBlock(article).kind === kind).length + 1
    const block = defaultBlock(kind)
    void guard('블록을 추가', async () => {
      await create(`${blockInfo[kind].name} ${count}`.slice(0, LIMITS.blockName), block, blockToHtml(block), [], position)
      showToast({ variant: 'success', title: `${blockInfo[kind].name} 블록을 추가했습니다.` })
    })
  }

  function reorder(id: string, to: 'first' | 'up' | 'down' | 'last') {
    if (!articles) return
    const ids = articles.map((article) => article.id)
    const index = ids.indexOf(id)
    const target = to === 'first' ? 0 : to === 'last' ? ids.length - 1 : index + (to === 'up' ? -1 : 1)
    if (index < 0 || target < 0 || target >= ids.length || target === index) return
    ids.splice(index, 1)
    ids.splice(target, 0, id)
    void guard('순서를 저장', () => putOrder(ids))
  }

  /** 복제: 이미지도 새로 올려서 원본을 지워도 복사본 이미지가 남게 한다. */
  function duplicate(article: StaticContentArticle) {
    if (blocked()) return
    void guard('블록을 복제', async () => {
      const document = new DOMParser().parseFromString(article.content ?? '', 'text/html')
      const files: File[] = []
      for (const image of Array.from(document.querySelectorAll('img[src^="/api/attachments/"]'))) {
        const response = await fetch(`${base}${image.getAttribute('src')}`, { credentials: 'include' }).catch(() => null)
        if (!response?.ok) throw new RequestError('이미지를 복사하지 못했습니다.')
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        image.setAttribute('src', url)
        files.push(new File([blob], `image-${files.length + 1}.${(blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`, { type: blob.type || 'image/png' }))
      }
      const block = toBlock(article)
      await create(`${article.title} 복사`.slice(0, LIMITS.blockName), block, document.body.innerHTML, files, (articles?.findIndex((item) => item.id === article.id) ?? -2) + 1)
      showToast({ variant: 'success', title: '블록을 복제했습니다.' })
    })
  }

  function save() {
    if (!draft) return
    const title = draft.title.trim()
    const problem = !title ? '블록 이름을 입력해 주세요.' : title.length > LIMITS.blockName ? `블록 이름은 ${LIMITS.blockName}자까지 입력할 수 있습니다.` : validateBlock(draft.block)
    if (problem) { setSaveError(problem); return }
    const html = toStoredHtml(blockToHtml(draft.block), base)
    void guard('블록을 저장', async () => {
      await call(`${path}/${encodeURIComponent(draft.id)}`, { method: 'POST', body: form(title, draft.block, html, collectInlineImages(html, images.current)) }, '블록을 저장할')
      await reload(draft.id)
      showToast({ variant: 'success', title: '블록을 저장했습니다.' })
    })
  }

  function remove() {
    if (!deleting) return
    void guard('블록을 삭제', async () => {
      await call(`${path}/${encodeURIComponent(deleting.id)}`, { method: 'DELETE' }, '블록을 삭제할')
      setDeleting(null)
      await reload(draft?.id === deleting.id ? null : draft?.id)
      showToast({ variant: 'success', title: '블록을 삭제했습니다.' })
    })
  }

  function cancel() {
    const article = articles?.find((item) => item.id === draft?.id)
    if (!article) return
    setDraft(draftOf(article))
    setSaveError('')
    setRevision((value) => value + 1)
  }

  const update = (change: Partial<Draft>) => setDraft((current) => current ? { ...current, ...change, dirty: true } : current)

  if (error) return <Alert variant="danger" title="페이지 구성을 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button>}>{error}</Alert>
  if (articles === null) return <div className="site-categories-loading" role="status"><Spinner label="페이지 구성 불러오는 중" /><span>페이지 구성을 불러오는 중입니다.</span></div>

  const selected = draft ? articles.find((article) => article.id === draft.id) : undefined
  const editorFallback = <div className="site-categories-loading" role="status"><Spinner label="편집기 불러오는 중" /><span>편집기를 불러오는 중입니다.</span></div>

  return <div className={`page-builder${panelOpen && draft ? ' has-panel' : ''}`}>
    {showHelp && <Alert className="page-builder-guide" variant="info" title="페이지 구성 방법" onDismiss={() => setShowHelp(false)}>
      <ol>
        <li>블록 사이나 맨 아래의 + 를 누르고 종류를 고르면 그 자리에 바로 추가됩니다. 검색해서 고를 수도 있습니다.</li>
        <li>미리보기에서 블록을 누르면 순서·복제·삭제 버튼이 나옵니다. 순서는 누르는 즉시 저장됩니다.</li>
        <li>글과 표는 미리보기에서 바로 고치고, 나머지 블록은 속성에서 고칩니다. 고친 내용은 저장을 눌러야 사이트에 반영됩니다.</li>
      </ol>
    </Alert>}

    <section className="page-builder-canvas" aria-label="페이지 미리보기">
      <div className="page-builder-canvas-bar">
        <span>{articles.length}개 블록 · 사이트에는 이 순서대로 보입니다.</span>
        <div className="block-segmented" role="radiogroup" aria-label="미리보기 화면">
          <button type="button" role="radio" aria-checked={device === 'mobile'} className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')}>모바일</button>
          <button type="button" role="radio" aria-checked={device === 'pc'} className={device === 'pc' ? 'is-active' : ''} onClick={() => setDevice('pc')}>PC</button>
        </div>
      </div>
      <div className={`page-builder-frame is-${device}`}>
        {articles.length === 0 && <div className="static-content-empty"><strong>아직 블록이 없습니다.</strong><p>아래 블록 추가를 눌러 첫 블록을 넣어 주세요.</p></div>}
        {articles.length > 0 && <ol className="page-builder-blocks">
          {articles.map((article, index) => {
            const isSelected = draft?.id === article.id
            const block = isSelected && draft ? draft.block : toBlock(article)
            const inline = isSelected && (block.kind === 'text' || block.kind === 'table')
            return <li key={article.id} className="page-block-slot">
              <BlockInserter variant="line" label={`${index + 1}번째 블록 위에 추가`} disabled={pending} onPick={(kind) => add(kind, index)} />
              <div className={`page-block${isSelected ? ' is-selected' : ''}`} onClick={() => select(article)}>
              <div className="page-block-head">
                <button type="button" className="page-block-label" aria-pressed={isSelected} aria-label={`${article.title} 블록 선택`} onClick={(event) => { event.stopPropagation(); select(article) }}>
                  {String(index + 1).padStart(2, '0')} · {blockInfo[block.kind].name} · {isSelected && draft ? draft.title : article.title}{isSelected && draft?.dirty ? ' (저장 안 됨)' : ''}
                </button>
                {isSelected && <div className="page-block-toolbar" role="toolbar" aria-label="선택한 블록">
                  <Button size="small" variant="secondary" disabled={pending || index === 0} onClick={(event) => { event.stopPropagation(); reorder(article.id, 'first') }}>맨 위</Button>
                  <Button size="small" variant="secondary" disabled={pending || index === 0} onClick={(event) => { event.stopPropagation(); reorder(article.id, 'up') }}>위로</Button>
                  <Button size="small" variant="secondary" disabled={pending || index === articles.length - 1} onClick={(event) => { event.stopPropagation(); reorder(article.id, 'down') }}>아래로</Button>
                  <Button size="small" variant="secondary" disabled={pending || index === articles.length - 1} onClick={(event) => { event.stopPropagation(); reorder(article.id, 'last') }}>맨 아래</Button>
                  <Button size="small" variant="secondary" disabled={pending} onClick={(event) => { event.stopPropagation(); duplicate(article) }}>복제</Button>
                  <Button size="small" variant="outline-danger" disabled={pending} onClick={(event) => { event.stopPropagation(); setDeleting(article) }}>삭제</Button>
                </div>}
              </div>
              <BlockErrorBoundary key={`${article.id}-${isSelected}`}>
              {inline && draft ? <Suspense fallback={editorFallback}>
                {block.kind === 'table'
                  ? <div className="ss-block ss-table" data-style={block.style}><RichTextEditor key={`${draft.id}-${selected?.lastModifiedDate ?? ''}-${revision}`} mode="table" label="표" initialContent={block.html} disabled={pending} onChange={(html) => update({ block: { ...block, html } })} onImageAdd={(url, file) => images.current.set(url, file)} /></div>
                  : <RichTextEditor key={`${draft.id}-${selected?.lastModifiedDate ?? ''}-${revision}`} label="글" initialContent={block.kind === 'text' ? block.html : ''} disabled={pending} onChange={(html) => update({ block: { kind: 'text', html } })} onImageAdd={(url, file) => images.current.set(url, file)} />}
              </Suspense> : <BlockPreview block={block} mapsClientId={mapsClientId} />}
              </BlockErrorBoundary>
              {isSelected && draft && <div className="page-block-actions" onClick={(event) => event.stopPropagation()}>
                {saveError && !panelOpen && <p className="static-content-error" role="alert">{saveError}</p>}
                <Button size="small" variant="secondary" aria-expanded={panelOpen} onClick={() => setPanelOpen(true)}>속성</Button>
                <Button size="small" variant="secondary" disabled={pending || !draft.dirty} onClick={cancel}>변경 취소</Button>
                <Button size="small" disabled={pending || !draft.dirty} onClick={save}>{pending ? '저장 중…' : '저장'}</Button>
              </div>}
              </div>
            </li>
          })}
        </ol>}
        <BlockInserter variant="button" label="맨 아래에 블록 추가" disabled={pending} onPick={(kind) => add(kind, articles.length)} />
      </div>
    </section>

    <Offcanvas modal={false} open={panelOpen && Boolean(draft && selected)} onOpenChange={setPanelOpen}>
      {draft && selected && <OffcanvasContent side="right" className="page-builder-panel" onInteractOutside={(event) => event.preventDefault()}>
        <OffcanvasTitle>{blockInfo[draft.block.kind].name} 속성</OffcanvasTitle>
        <OffcanvasDescription>고친 내용은 미리보기에 바로 보이고, 저장을 눌러야 사이트에 반영됩니다.</OffcanvasDescription>
        <label className="block-field"><span className="block-field-label">블록 이름 (콘솔에서만 보임)</span><input className="input" maxLength={LIMITS.blockName} value={draft.title} disabled={pending} onChange={(event) => update({ title: event.target.value })} /><span className="block-field-hint">{draft.title.trim().length}/{LIMITS.blockName}자</span></label>
        <BlockProperties block={draft.block} pages={pages} disabled={pending} onChange={(block) => update({ block })} onImageAdd={(url, file) => images.current.set(url, file)} />
        {saveError && <p className="static-content-error" role="alert">{saveError}</p>}
        <div className="page-builder-panel-actions">
          <Button size="small" variant="secondary" onClick={() => setPanelOpen(false)}>닫기</Button>
          <Button size="small" disabled={pending || !draft.dirty} onClick={save}>{pending ? '저장 중…' : '저장'}</Button>
        </div>
      </OffcanvasContent>}
    </Offcanvas>

    <Modal open={deleting !== null} onOpenChange={(open) => { if (!open && !pending) setDeleting(null) }}>
      {deleting && <ModalContent size="small">
        <ModalTitle>블록을 삭제할까요?</ModalTitle>
        <ModalDescription>‘{deleting.title}’ 블록과 블록의 이미지가 삭제되고 되돌릴 수 없습니다.</ModalDescription>
        <div className="static-content-modal-actions"><Button size="small" variant="secondary" disabled={pending} onClick={() => setDeleting(null)}>취소</Button><Button size="small" variant="danger" disabled={pending} onClick={remove}>{pending ? '삭제 중…' : '삭제'}</Button></div>
      </ModalContent>}
    </Modal>
  </div>
}

/** 저장된(또는 고치는 중인) 블록을 사이트와 같은 모양으로 보여 준다. 링크는 눌러도 이동하지 않는다. */
function BlockPreview({ block, mapsClientId }: { block: BlockModel; mapsClientId?: string }) {
  const empty = (block.kind === 'gallery' || block.kind === 'slide') && block.items.length === 0
    ? '오른쪽 속성에서 이미지를 추가해 주세요.'
    : block.kind === 'video' && !block.url ? '오른쪽 속성에 유튜브 주소를 넣어 주세요.'
      : block.kind === 'map' && !block.address ? '오른쪽 속성에 장소와 주소를 넣어 주세요.' : ''
  const html = empty ? '' : blockToHtml(block)
  const ref = useRef<HTMLDivElement>(null)
  // 지도 블록은 주소 입력이 멈춘 뒤에 네이버 지도를 그린다(키가 없으면 텍스트만)
  useEffect(() => {
    const element = ref.current
    if (!element || block.kind !== 'map') return
    let cleanup = () => {}
    const timer = window.setTimeout(() => { cleanup = enhanceMapBlocks(element, mapsClientId) }, 600)
    return () => { window.clearTimeout(timer); cleanup() }
  }, [html, block.kind, mapsClientId])
  return <div className="ss-content" onClickCapture={(event) => { if ((event.target as HTMLElement).closest('a')) event.preventDefault() }}>
    {empty ? <p className="page-block-empty">{empty}</p> : <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />}
  </div>
}
