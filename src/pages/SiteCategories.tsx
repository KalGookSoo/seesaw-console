import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { CategoryMenuTree, CategorySettings } from '../components/CategoryMenuTree'
import { CategoryHomePreview } from '../components/CategoryHomePreview'
import { CategoryEditForm } from '../components/CategoryEditForm'
import { Dropdown } from '../components/Dropdown'
import { ToastProvider } from '../components/ToastProvider'
import type { CategoryAccess, CategoryNode } from '../components/CategoryMenuTree'
import { Spinner } from '../components/Display'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs'
import { useSession } from '../auth/session'
import { Badge } from '../components/Badge'
import { categoryTypeNames } from '../components/categoryTypes'
import { StaticContentArticles } from './StaticContentArticles'
import { QnaQuestions } from './QnaQuestions'

type Result = { categories: CategoryNode[] }

/** 페이지 구성의 버튼이 연결할 수 있는 사이트 메뉴(메뉴 그룹 제외). */
function pageOptions(nodes: readonly CategoryNode[], prefix = ''): { id: string; name: string }[] {
  return nodes.flatMap((node) => [...(node.type === 'NONE' ? [] : [{ id: node.id, name: `${prefix}${node.name}` }]), ...pageOptions(node.children, `${prefix}${node.name} › `)])
}
const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'

function findCategory(nodes: readonly CategoryNode[], id: string): CategoryNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = findCategory(node.children, id)
    if (found) return found
  }
}

export function SiteCategories({ siteId, siteName, categoryId }: { siteId: string; siteName: string; categoryId?: string }) {
  const [categories, setCategories] = useState<CategoryNode[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [parentId, setParentId] = useState('root')
  const [access, setAccess] = useState<CategoryAccess>()
  const [accessError, setAccessError] = useState('')
  const [accessAttempt, setAccessAttempt] = useState(0)
  const { setUser } = useSession()
  const navigate = useNavigate()
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(`${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/categories`, { credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice' }, signal: controller.signal })
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(response.status === 403 ? '카테고리를 조회할 권한이 없습니다.' : response.status === 404 ? '사이트를 찾을 수 없습니다.' : '카테고리를 불러오지 못했습니다.'); return }
        const result = await response.json() as Result
        if (!Array.isArray(result.categories)) { setError('카테고리 응답을 확인할 수 없습니다.'); return }
        if (!controller.signal.aborted) setCategories(result.categories)
      } catch { if (!controller.signal.aborted) setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    }
    void load()
    return () => controller.abort()
  }, [siteId, attempt, navigate, setUser])
  useEffect(() => {
    if (!categoryId || categoryId === 'new') return
    const controller = new AbortController()
    async function loadAccess() {
      setAccess(undefined)
      setAccessError('')
      try {
        const response = await fetch(`${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/categories/${encodeURIComponent(categoryId!)}/access-settings`, { credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice' }, signal: controller.signal })
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setAccessError(response.status === 403 ? '접근 권한을 조회할 권한이 없습니다.' : response.status === 404 ? '해당 카테고리를 찾을 수 없습니다.' : '접근 권한을 불러오지 못했습니다.'); return }
        const result = await response.json() as Partial<CategoryAccess>
        if (typeof result.userRead !== 'boolean' || typeof result.userCreate !== 'boolean' || typeof result.anonymousRead !== 'boolean') { setAccessError('접근 권한 응답을 확인할 수 없습니다.'); return }
        if (!controller.signal.aborted) setAccess({ userRead: result.userRead, userCreate: result.userCreate, anonymousRead: result.anonymousRead })
      } catch { if (!controller.signal.aborted) setAccessError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    }
    void loadAccess()
    return () => controller.abort()
  }, [siteId, categoryId, accessAttempt, navigate, setUser])
  async function saveAccess(value: CategoryAccess) {
    const response = await fetch(`${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/categories/${encodeURIComponent(categoryId!)}/access-settings`, {
      method: 'PUT', credentials: 'include', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', 'X-Seesaw-Client': 'backoffice' },
      body: JSON.stringify(value),
    }).catch((cause: unknown) => { throw new Error(cause instanceof Error && cause.name === 'TimeoutError' ? '요청 시간이 초과되었습니다. 변경 여부를 확인한 후 다시 시도해 주세요.' : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') })
    if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); throw new Error('다시 로그인해 주세요.') }
    if (!response.ok) throw new Error(response.status === 403 ? '접근 권한을 변경할 권한이 없습니다.' : response.status === 404 ? '해당 카테고리를 찾을 수 없습니다.' : response.status === 400 || response.status === 422 ? '권한 조합을 확인해 주세요. 비로그인 읽기를 허용하려면 일반 사용자 읽기도 허용해야 합니다.' : '서버에서 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    setAccess(await response.json() as CategoryAccess)
  }
  async function saveCategory(draft: CategoryNode) {
    const response = await fetch(`${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/categories/${encodeURIComponent(draft.id)}`, {
      method: 'PUT', credentials: 'include', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', 'X-Seesaw-Client': 'backoffice' },
      body: JSON.stringify({ name: draft.name, description: draft.description, type: draft.type, siteExposed: draft.siteExposed, siteExposedOrder: draft.siteExposedOrder, exposed: draft.exposed, sequence: draft.sequence }),
    }).catch((cause: unknown) => { throw new Error(cause instanceof Error && cause.name === 'TimeoutError' ? '요청 시간이 초과되었습니다. 변경 여부를 확인한 후 다시 시도해 주세요.' : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') })
    if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); throw new Error('다시 로그인해 주세요.') }
    if (!response.ok) throw new Error(response.status === 403 ? '카테고리를 수정할 권한이 없습니다.' : response.status === 404 ? '해당 카테고리를 찾을 수 없습니다.' : response.status === 400 || response.status === 422 ? '입력한 내용을 확인해 주세요.' : '서버에서 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    const result = await response.json() as { category: CategoryNode }
    function replace(nodes: readonly CategoryNode[]): CategoryNode[] {
      return nodes.map((node) => node.id === draft.id ? { ...node, ...result.category, children: node.children } : { ...node, children: replace(node.children) })
    }
    setCategories((previous) => previous ? replace(previous) : previous)
  }
  async function createCategory(draft: CategoryNode) {
    const response = await fetch(`${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/categories`, {
      method: 'POST', credentials: 'include', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', 'X-Seesaw-Client': 'backoffice' },
      body: JSON.stringify({ name: draft.name, description: draft.description, type: draft.type, siteExposed: draft.siteExposed, siteExposedOrder: draft.siteExposedOrder, exposed: draft.exposed, sequence: draft.sequence, parentId: parentId === 'root' ? null : parentId }),
    }).catch((cause: unknown) => { throw new Error(cause instanceof Error && cause.name === 'TimeoutError' ? '요청 시간이 초과되었습니다. 생성 여부를 확인한 후 다시 시도해 주세요.' : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') })
    if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); throw new Error('다시 로그인해 주세요.') }
    if (!response.ok) throw new Error(response.status === 403 ? '카테고리를 생성할 권한이 없습니다.' : response.status === 404 ? '상위 카테고리를 찾을 수 없습니다.' : response.status === 400 || response.status === 422 ? '입력한 내용을 확인해 주세요.' : '서버에서 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    const result = await response.json() as { category: CategoryNode }
    setCategories(null)
    navigate(`/workspace/sites/${encodeURIComponent(siteId)}/categories/${encodeURIComponent(result.category.id)}`)
    setAttempt((value) => value + 1)
  }
  const category = categories && categoryId ? findCategory(categories, categoryId) : undefined
  const listPath = `/workspace/sites/${encodeURIComponent(siteId)}/categories`
  if (categoryId === 'new' && categories && !error) {
    const options = (nodes: readonly CategoryNode[], depth = 0): { value: string; label: string }[] => nodes.flatMap((node) => [{ value: node.id, label: `${'— '.repeat(depth)}${node.name}` }, ...options(node.children, depth + 1)])
    const initial: CategoryNode = { id: 'new', name: '', description: null, type: 'BOARD', parentId: null, exposed: true, siteExposed: false, sequence: 0, siteExposedOrder: 0, url: '#', children: [] }
    return <div className="account-detail category-detail-page"><div className="ws-breadcrumb"><Link to={listPath}>카테고리 관리</Link> <span>/</span> 카테고리 추가</div><div className="account-detail-header"><div><p className="ws-eyebrow">NEW CATEGORY</p><h2>카테고리 추가</h2><p>{siteName}에 카테고리를 추가합니다.</p></div></div><section className="account-detail-card category-detail-page-card"><div className="category-create-parent"><label htmlFor="category-parent" className="form-field-label">상위 카테고리</label><Dropdown id="category-parent" value={parentId} onValueChange={setParentId} options={[{ value: 'root', label: '최상위 카테고리' }, ...options(categories)]} /></div><ToastProvider><CategoryEditForm category={initial} onCancel={() => navigate(listPath)} onSave={createCategory} submitLabel="카테고리 추가" typeEditable /></ToastProvider></section></div>
  }
  if (categoryId && categories && !error) return category ? <div className="account-detail category-detail-page"><div className="ws-breadcrumb"><Link to={listPath}>카테고리 관리</Link> <span>/</span> 카테고리 상세</div><div className="account-detail-header"><div><p className="ws-eyebrow">CATEGORY DETAIL</p><h2>{category.name}</h2><p className="category-detail-type"><Badge variant="primary">유형 · {categoryTypeNames[category.type]}</Badge><span>유형은 만들 때 정하며 바꿀 수 없습니다.</span></p><p>{category.description || '카테고리 정보와 접근 권한을 설정합니다.'}</p></div></div><section className="account-detail-card category-detail-page-card"><CategorySettings category={category} pageContent={category.type === 'STATIC_CONTENT' ? <StaticContentArticles siteId={siteId} categoryId={category.id} pages={pageOptions(categories)} /> : category.type === 'QNA' ? <QnaQuestions siteId={siteId} categoryId={category.id} /> : undefined} pageLabel={category.type === 'QNA' ? '문의 관리' : '페이지 구성'} access={access} accessConnection={{ error: accessError, onRetry: () => setAccessAttempt((value) => value + 1), onSave: saveAccess }} onCancel={() => navigate(listPath)} onSave={saveCategory} /></section><div className="workspace-page-actions"><Link className="button button--small button--secondary" to={listPath}>목록으로</Link></div></div> : <div className="account-detail-state" role="alert"><h2>카테고리를 찾을 수 없습니다</h2><p>현재 조회 가능한 카테고리에 없습니다.</p><Link className="button button--small button--secondary" to={listPath}>목록으로</Link></div>
  return <div className="site-categories">
    <div className="site-categories-heading"><div><p className="ws-eyebrow">CONTENT STRUCTURE</p><h2>카테고리 관리</h2><p>{siteName}의 카테고리를 목적에 맞게 살펴보고 관리합니다.</p></div><Button size="small" onClick={() => navigate(`${listPath}/new`)}>카테고리 추가</Button></div>
    <div className="site-categories-tree">{error ? <Alert variant="danger" title="카테고리를 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={() => { setError(''); setAttempt((value) => value + 1) }}>다시 시도</Button>}>{error}</Alert> : categories === null ? <div className="site-categories-loading" role="status"><Spinner label="카테고리 불러오는 중" /><span>카테고리를 불러오는 중입니다.</span></div> : <Tabs key={siteId} defaultValue="structure" className="site-categories-tabs"><TabsList aria-label="카테고리 관리 메뉴"><TabsTrigger value="structure">카테고리 목록</TabsTrigger><TabsTrigger value="home">사이트 메인 미리보기</TabsTrigger></TabsList><TabsContent value="structure" className="site-categories-tab-content"><CategoryMenuTree categories={categories} onSelect={(node) => navigate(`${listPath}/${encodeURIComponent(node.id)}`)} /></TabsContent><TabsContent value="home" className="site-categories-tab-content"><CategoryHomePreview categories={categories} siteName={siteName} /></TabsContent></Tabs>}</div>
  </div>
}
