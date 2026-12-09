import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { CategoryMenuTree, CategorySettings } from '../components/CategoryMenuTree'
import { CategoryHomePreview } from '../components/CategoryHomePreview'
import type { CategoryNode } from '../components/CategoryMenuTree'
import { Spinner } from '../components/Display'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs'
import { useSession } from '../auth/session'

type Result = { categories: CategoryNode[] }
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
  const category = categories && categoryId ? findCategory(categories, categoryId) : undefined
  const listPath = `/workspace/sites/${encodeURIComponent(siteId)}/categories`
  if (categoryId && categories && !error) return category ? <div className="account-detail category-detail-page"><div className="ws-breadcrumb"><Link to={listPath}>카테고리 관리</Link> <span>/</span> 카테고리 상세</div><div className="account-detail-header"><div><p className="ws-eyebrow">CATEGORY DETAIL</p><h2>{category.name}</h2><p>{category.description || '카테고리 정보와 접근 권한을 설정합니다.'}</p></div></div><section className="account-detail-card category-detail-page-card"><CategorySettings category={category} onCancel={() => navigate(listPath)} /></section><div className="workspace-page-actions"><Link className="button button--small button--secondary" to={listPath}>목록으로</Link></div></div> : <div className="account-detail-state" role="alert"><h2>카테고리를 찾을 수 없습니다</h2><p>현재 조회 가능한 카테고리에 없습니다.</p><Link className="button button--small button--secondary" to={listPath}>목록으로</Link></div>
  return <div className="site-categories">
    <div className="site-categories-heading"><div><p className="ws-eyebrow">CONTENT STRUCTURE</p><h2>카테고리 관리</h2><p>{siteName}의 카테고리를 목적에 맞게 살펴보고 관리합니다.</p></div><Button size="small" disabled>카테고리 추가</Button></div>
    <div className="site-categories-tree">{error ? <Alert variant="danger" title="카테고리를 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={() => { setError(''); setAttempt((value) => value + 1) }}>다시 시도</Button>}>{error}</Alert> : categories === null ? <div className="site-categories-loading" role="status"><Spinner label="카테고리 불러오는 중" /><span>카테고리를 불러오는 중입니다.</span></div> : <Tabs key={siteId} defaultValue="structure" className="site-categories-tabs"><TabsList aria-label="카테고리 관리 메뉴"><TabsTrigger value="structure">카테고리 목록</TabsTrigger><TabsTrigger value="home">사이트 메인 미리보기</TabsTrigger></TabsList><TabsContent value="structure" className="site-categories-tab-content"><CategoryMenuTree categories={categories} onSelect={(node) => navigate(`${listPath}/${encodeURIComponent(node.id)}`)} /></TabsContent><TabsContent value="home" className="site-categories-tab-content"><CategoryHomePreview categories={categories} siteName={siteName} /></TabsContent></Tabs>}</div>
  </div>
}
