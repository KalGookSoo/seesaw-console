import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Tooltip } from './Tooltip'
import { Alert } from './Alert'
import { Button } from './Button'
import { Spinner } from './Display'
import { useToast } from './ToastContext'
import { ToastProvider } from './ToastProvider'
import { CategoryEditForm } from './CategoryEditForm'
import { PermissionSettings } from './PermissionSettings'
import { accessSummary } from './accessSummary'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'
import { Offcanvas, OffcanvasContent, OffcanvasDescription, OffcanvasTitle } from './Offcanvas'

type CategoryType = 'NONE' | 'STATIC_CONTENT' | 'BOARD' | 'QNA' | 'SCHEDULE' | 'STORE' | 'BUSINESS'
export type CategoryNode = Readonly<{ id: string; name: string; type: CategoryType; parentId: string | null; children: readonly CategoryNode[]; exposed: boolean; siteExposed: boolean; sequence: number; siteExposedOrder: number; description: string | null; url: string }>

const typeNames: Record<CategoryType, string> = { NONE: '메뉴 그룹', STATIC_CONTENT: '페이지', BOARD: '게시판', QNA: '문의', SCHEDULE: '일정', STORE: '상점', BUSINESS: '비즈니스' }

const typeIcons: Record<CategoryType, string> = {
  NONE: 'M3 6h6l2 2h10v10H3z',
  STATIC_CONTENT: 'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8',
  BOARD: 'M4 4h16v16H4z M4 9h16 M8 13h8 M8 17h6',
  QNA: 'M4 4h16v12H9l-5 4z M10 9a2 2 0 1 1 3 1.7c-.7.4-1 1-1 1.8 M12 15h.01',
  SCHEDULE: 'M4 6h16v14H4z M8 3v6 M16 3v6 M4 10h16 M8 14h2 M14 14h2',
  STORE: 'M4 10h16v10H4z M3 10l2-6h14l2 6 M9 20v-6h6v6',
  BUSINESS: 'M4 20V6l8-3v17 M12 9h8v11 M7 8h2 M7 12h2 M7 16h2 M15 12h2 M15 16h2',
}

function TreeIcon({ path }: { path: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
}

export type CategoryAccess = Readonly<{ userRead: boolean; userCreate: boolean; anonymousRead: boolean }>

export function CategoryMenuTree({ categories, accessByCategory = {}, onSelect }: { categories: readonly CategoryNode[]; accessByCategory?: Readonly<Record<string, CategoryAccess>>; onSelect?: (category: CategoryNode) => void }) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(categories.map((item) => item.id)))
  const [selected, setSelected] = useState<CategoryNode | null>(null)
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const toggle = (id: string) => setExpanded((previous) => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next })
  const renderNodes = (nodes: readonly CategoryNode[]) => <ul className="category-tree-list">{[...nodes].sort((a, b) => a.sequence - b.sequence).map((node) => <li key={node.id}>
    <div className="category-tree-row">
      {node.children.length > 0 ? <button className="category-tree-toggle" type="button" aria-label={`${node.name} 하위 항목`} aria-expanded={expanded.has(node.id)} onClick={() => toggle(node.id)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={expanded.has(node.id) ? 'M5 8l5 5 5-5' : 'M8 5l5 5-5 5'} /></svg></button> : <span className="category-tree-indent" aria-hidden="true" />}
      <button type="button" className="category-tree-select" aria-haspopup={onSelect ? undefined : "dialog"} onClick={(event) => { if (onSelect) { onSelect(node); return } trigger.current = event.currentTarget; setSelected(node); setOpen(true) }}><Tooltip content={typeNames[node.type]}><span className="category-tree-icon"><TreeIcon path={typeIcons[node.type]} /></span></Tooltip><span className="category-tree-name">{node.name}</span><span className="visually-hidden">{typeNames[node.type]}</span><span className="category-tree-status" title={node.exposed ? '카테고리 노출' : '카테고리 비노출'}><TreeIcon path={node.exposed ? 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6' : 'M3 3l18 18 M10 5.2A10 10 0 0 1 12 5c6 0 10 7 10 7a16 16 0 0 1-3 3.6 M6.2 6.2A17 17 0 0 0 2 12s4 7 10 7a10 10 0 0 0 4-0.8'} /><span className="visually-hidden">{node.exposed ? '카테고리 노출' : '카테고리 비노출'}</span></span><span className={`category-tree-status ${node.siteExposed ? '' : 'category-tree-status--inactive'}`} title={node.siteExposed ? '사이트 메인 노출' : '사이트 메인 비노출'}><TreeIcon path={node.siteExposed ? 'M3 11l9-8 9 8 M5 10v10h14V10 M9 20v-6h6v6' : 'M3 11l9-8 9 8 M5 10v10h14V10 M9 20v-6h6v6 M3 3l18 18'} /><span className="visually-hidden">{node.siteExposed ? '사이트 메인 노출' : '사이트 메인 비노출'}</span></span></button>
    </div>
    {node.children.length > 0 && expanded.has(node.id) && renderNodes(node.children)}
  </li>)}</ul>
  return <Offcanvas open={open} onOpenChange={setOpen}><section className="category-tree-panel" aria-label="카테고리 목록"><div className="category-tree-heading"><div><strong>카테고리 구조</strong><p>항목을 선택해 상세 정보를 확인하고 편집하세요.</p></div><span>최상위 {categories.length}개</span></div>{categories.length ? renderNodes(categories) : <p className="category-tree-empty">등록된 카테고리가 없습니다.</p>}</section>
    {selected && <OffcanvasContent className="category-tree-detail" onCloseAutoFocus={(event) => { event.preventDefault(); trigger.current?.focus() }}>
      <span className="category-tree-eyebrow">CATEGORY DETAILS</span><OffcanvasTitle>{selected.name}</OffcanvasTitle><OffcanvasDescription>{selected.description || '등록된 설명이 없습니다.'}</OffcanvasDescription>
      <CategorySettings category={selected} access={accessByCategory[selected.id]} onCancel={() => setOpen(false)} />
    </OffcanvasContent>}
  </Offcanvas>
}

/** 접근 권한 API 연결 상태. 없으면 저장 없는 미리보기로 표시한다. */
export type CategoryAccessConnection = Readonly<{ error: string; onRetry: () => void; onSave: (value: CategoryAccess) => Promise<void> }>

function ConnectedPermissionSettings({ category, access, connection }: { category: CategoryNode; access?: CategoryAccess; connection: CategoryAccessConnection }) {
  const { showToast } = useToast()
  if (connection.error) return <Alert variant="danger" title="접근 권한을 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={connection.onRetry}>다시 시도</Button>}>{connection.error}</Alert>
  if (!access) return <div className="site-categories-loading" role="status"><Spinner label="접근 권한 불러오는 중" /><span>접근 권한을 불러오는 중입니다.</span></div>
  async function save(value: CategoryAccess) {
    try {
      await connection.onSave(value)
      showToast({ variant: 'success', title: '접근 권한을 저장했습니다.' })
    } catch (error) {
      showToast({ variant: 'danger', title: '접근 권한을 저장하지 못했습니다.', description: error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.' })
      throw error
    }
  }
  return <>{category.exposed && !access.userRead && !access.anonymousRead && <Alert variant="warning" title="카테고리 노출을 확인해 주세요">{accessSummary(access).description} 다른 회원의 글은 운영진만 읽을 수 있으므로, 일반 사용자에게 카테고리를 보이지 않으려면 기본 정보에서 카테고리 노출을 끄는 것을 권장합니다.</Alert>}<PermissionSettings key={category.id} categoryName={category.name} value={access} onSave={save} savedMessage="접근 권한을 저장했습니다." /></>
}

export function CategorySettings({ category, access, accessConnection, pageContent, onCancel, onSave }: { category: CategoryNode; access?: CategoryAccess; accessConnection?: CategoryAccessConnection; pageContent?: ReactNode; onCancel: () => void; onSave?: (draft: CategoryNode) => Promise<void> }) {
  return <ToastProvider><Tabs key={category.id} defaultValue="overview" className="category-detail-tabs"><TabsList aria-label="카테고리 상세"><TabsTrigger value="overview">기본 정보</TabsTrigger><TabsTrigger value="access">접근 권한</TabsTrigger>{pageContent && <TabsTrigger value="page">페이지 구성</TabsTrigger>}</TabsList><TabsContent value="overview"><CategoryEditForm key={category.id} category={category} onCancel={onCancel} onSave={onSave} /></TabsContent><TabsContent value="access"><div className="category-permission-preview">{accessConnection ? <ConnectedPermissionSettings category={category} access={access} connection={accessConnection} /> : <>{!access && <p className="category-permission-preview-notice">현재 권한을 불러오지 않았습니다. 아래 설정은 미리보기이며 저장되지 않습니다.</p>}<PermissionSettings key={category.id} categoryName={category.name} value={access ?? { userRead: false, userCreate: false, anonymousRead: false }} onSave={() => {}} previewOnly /></>}</div></TabsContent>{pageContent && <TabsContent value="page">{pageContent}</TabsContent>}</Tabs></ToastProvider>
}
