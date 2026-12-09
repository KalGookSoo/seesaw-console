import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { CategoryMenuTree } from '../components/CategoryMenuTree'
import { CategoryHomePreview } from '../components/CategoryHomePreview'
import type { CategoryNode } from '../components/CategoryMenuTree'
import { Spinner } from '../components/Display'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs'
import { useSession } from '../auth/session'

type Result = { categories: CategoryNode[] }
const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'

export function SiteCategories({ siteId, siteName }: { siteId: string; siteName: string }) {
  const [categories, setCategories] = useState<CategoryNode[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const { setUser } = useSession()
  const navigate = useNavigate()
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(`${base}/api/categories/by-site-id/${encodeURIComponent(siteId)}`, { credentials: 'include', signal: controller.signal })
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
  return <div className="site-categories">
    <div className="site-categories-heading"><div><p className="ws-eyebrow">CONTENT STRUCTURE</p><h2>카테고리 관리</h2><p>{siteName}의 카테고리를 목적에 맞게 살펴보고 관리합니다.</p></div><Button size="small" disabled>카테고리 추가</Button></div>
    <Alert variant="info" title="카테고리 관리 기능 준비 중">현재 노출된 카테고리만 표시됩니다. 비노출 항목 조회와 카테고리·권한 변경은 준비 중입니다.</Alert>
    <div className="site-categories-tree">{error ? <Alert variant="danger" title="카테고리를 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={() => { setError(''); setAttempt((value) => value + 1) }}>다시 시도</Button>}>{error}</Alert> : categories === null ? <div className="site-categories-loading" role="status"><Spinner label="카테고리 불러오는 중" /><span>카테고리를 불러오는 중입니다.</span></div> : <Tabs key={siteId} defaultValue="structure" className="site-categories-tabs"><TabsList aria-label="카테고리 관리 메뉴"><TabsTrigger value="structure">구조 보기</TabsTrigger><TabsTrigger value="edit">카테고리 편집</TabsTrigger><TabsTrigger value="home">사이트 메인 미리보기</TabsTrigger></TabsList><TabsContent value="structure" className="site-categories-tab-content"><CategoryMenuTree categories={categories} readOnly /></TabsContent><TabsContent value="edit" className="site-categories-tab-content"><CategoryMenuTree categories={categories} /></TabsContent><TabsContent value="home" className="site-categories-tab-content"><CategoryHomePreview categories={categories} siteName={siteName} /></TabsContent></Tabs>}</div>
  </div>
}
