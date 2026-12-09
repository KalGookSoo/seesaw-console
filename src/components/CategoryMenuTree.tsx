import { useRef, useState } from 'react'
import { Button } from './Button'
import { CategoryEditForm } from './CategoryEditForm'
import { PermissionSettings } from './PermissionSettings'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'
import { Offcanvas, OffcanvasContent, OffcanvasDescription, OffcanvasTitle } from './Offcanvas'

type CategoryType = 'NONE' | 'STATIC_CONTENT' | 'BOARD' | 'QNA' | 'SCHEDULE' | 'STORE' | 'BUSINESS'
export type CategoryNode = Readonly<{ id: string; name: string; type: CategoryType; parentId: string | null; children: readonly CategoryNode[]; exposed: boolean; siteExposed: boolean; sequence: number; siteExposedOrder: number; description: string | null; url: string }>

const typeNames: Record<CategoryType, string> = { NONE: '메뉴 그룹', STATIC_CONTENT: '페이지', BOARD: '게시판', QNA: '문의', SCHEDULE: '일정', STORE: '상점', BUSINESS: '비즈니스' }

export type CategoryAccess = Readonly<{ userRead: boolean; userCreate: boolean; anonymousRead: boolean }>

function AccessStatus({ allowed }: { allowed: boolean }) {
  return <span className={`access-status ${allowed ? 'access-status--allowed' : 'access-status--denied'}`}><span aria-hidden="true">{allowed ? '✓' : '−'}</span>{allowed ? '허용' : '허용 안 함'}</span>
}

export function CategoryMenuTree({ categories, accessByCategory = {}, readOnly = false }: { categories: readonly CategoryNode[]; accessByCategory?: Readonly<Record<string, CategoryAccess>>; readOnly?: boolean }) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(categories.map((item) => item.id)))
  const [selected, setSelected] = useState<CategoryNode | null>(null)
  const [open, setOpen] = useState(false)
  const [editingInfo, setEditingInfo] = useState(false)
  const [editingAccess, setEditingAccess] = useState(false)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const toggle = (id: string) => setExpanded((previous) => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next })
  const renderNodes = (nodes: readonly CategoryNode[]) => <ul className="category-tree-list">{[...nodes].sort((a, b) => a.sequence - b.sequence).map((node) => <li key={node.id}>
    <div className="category-tree-row">
      {node.children.length > 0 ? <button className="category-tree-toggle" type="button" aria-label={`${node.name} 하위 항목`} aria-expanded={expanded.has(node.id)} onClick={() => toggle(node.id)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={expanded.has(node.id) ? 'M5 8l5 5 5-5' : 'M8 5l5 5-5 5'} /></svg></button> : <span className="category-tree-indent" aria-hidden="true" />}
      <button type="button" className="category-tree-select" aria-haspopup="dialog" onClick={(event) => { trigger.current = event.currentTarget; setSelected(node); setEditingInfo(false); setEditingAccess(false); setOpen(true) }}><span className="category-tree-icon" aria-hidden="true">{node.children.length ? '▤' : '◈'}</span><span className="category-tree-name">{node.name}</span><span className="category-tree-type">{typeNames[node.type]}</span>{!node.exposed && <span className="category-tree-hidden">비노출</span>}</button>
    </div>
    {node.children.length > 0 && expanded.has(node.id) && renderNodes(node.children)}
  </li>)}</ul>
  return <Offcanvas open={open} onOpenChange={setOpen}><section className="category-tree-panel" aria-label="카테고리 목록"><div className="category-tree-heading"><div><strong>카테고리 구조</strong><p>{readOnly ? '항목을 선택해 상세 정보를 확인하세요.' : '편집할 항목을 선택하세요.'}</p></div><span>최상위 {categories.length}개</span></div>{categories.length ? renderNodes(categories) : <p className="category-tree-empty">등록된 카테고리가 없습니다.</p>}</section>
    {selected && <OffcanvasContent className="category-tree-detail" onCloseAutoFocus={(event) => { event.preventDefault(); trigger.current?.focus() }}>
      <span className="category-tree-eyebrow">CATEGORY DETAILS</span><OffcanvasTitle>{selected.name}</OffcanvasTitle><OffcanvasDescription>{selected.description || '등록된 설명이 없습니다.'}</OffcanvasDescription>
      <Tabs key={selected.id} defaultValue="overview" className="category-detail-tabs"><TabsList aria-label="카테고리 상세"><TabsTrigger value="overview">기본 정보</TabsTrigger><TabsTrigger value="access">접근 권한</TabsTrigger></TabsList><TabsContent value="overview">{editingInfo ? <CategoryEditForm key={selected.id} category={selected} onCancel={() => setEditingInfo(false)} /> : <>{!readOnly && <div className="category-detail-actions"><Button size="small" variant="secondary" onClick={() => setEditingInfo(true)}>정보 편집</Button></div>}<dl><div><dt>유형</dt><dd>{typeNames[selected.type]}</dd></div><div><dt>카테고리 노출</dt><dd>{selected.exposed ? '노출' : '비노출'}</dd></div><div><dt>사이트 메인 노출</dt><dd>{selected.siteExposed ? '노출' : '비노출'}</dd></div><div><dt>정렬 순서</dt><dd>{selected.sequence}</dd></div>{selected.siteExposed && <div><dt>메인 노출 순서</dt><dd>{selected.siteExposedOrder}</dd></div>}</dl><p className="category-detail-hint">노출 설정과 콘텐츠 접근 권한은 별도로 관리합니다.</p></>}</TabsContent><TabsContent value="access">{editingAccess ? <div className="category-permission-preview"><p className="category-permission-preview-notice">현재 권한을 불러오지 않았습니다. 아래 설정은 미리보기이며 저장되지 않습니다.</p><PermissionSettings key={selected.id} categoryName={selected.name} value={{ userRead: false, userCreate: false, anonymousRead: false }} onSave={() => {}} previewOnly /><Button size="small" variant="secondary" onClick={() => setEditingAccess(false)}>돌아가기</Button></div> : <div className="category-access">{!readOnly && <div className="category-detail-actions"><Button size="small" variant="secondary" onClick={() => setEditingAccess(true)}>권한 편집</Button></div>}<div className="access-heading"><div><span>ACCESS OVERVIEW</span><h5>누가 무엇을 할 수 있나요?</h5></div><span className="access-readonly">읽기 전용</span></div><p className="access-scope">이 권한은 선택한 카테고리에만 적용됩니다. 상위 카테고리에서 상속하지 않습니다.</p>{accessByCategory[selected.id] ? <div className="access-role-list"><section className="access-role"><div className="access-role-header"><span className="access-role-symbol" aria-hidden="true">●</span><div><h6>일반 사용자</h6><p>사이트에 가입한 회원</p></div></div><dl className="access-actions"><div><dt>다른 회원의 글 읽기</dt><dd><AccessStatus allowed={accessByCategory[selected.id].userRead} /></dd></div><div><dt>새 글 작성</dt><dd><AccessStatus allowed={accessByCategory[selected.id].userCreate} /></dd></div></dl><p className="access-role-foot">회원은 권한 설정과 관계없이 본인 글을 조회·수정·삭제할 수 있습니다.</p></section><section className="access-role"><div className="access-role-header"><span className="access-role-symbol access-role-symbol--guest" aria-hidden="true">◌</span><div><h6>비로그인 사용자</h6><p>로그인하지 않은 방문자</p></div></div><dl className="access-actions"><div><dt>공개 글 읽기</dt><dd><AccessStatus allowed={accessByCategory[selected.id].anonymousRead} /></dd></div><div><dt>새 글 작성</dt><dd><AccessStatus allowed={false} /></dd></div></dl><p className="access-role-foot">비로그인 읽기를 허용하면 일반 사용자 읽기도 허용해야 합니다.</p></section></div> : <p className="access-unknown">권한 정보를 불러오지 않았습니다.</p>}<section className="access-admin"><span className="access-admin-mark" aria-hidden="true">✦</span><div><h6>관리 역할</h6><p>최고관리자와 해당 사이트의 관리자·스태프는 콘텐츠를 운영합니다. 카테고리와 권한 설정은 최고관리자와 관리자만 변경할 수 있습니다.</p></div><span>고정</span></section><p className="category-access-planned">권한 편집은 현재 미리보기로 제공되며 저장되지 않습니다.</p></div>}</TabsContent></Tabs>
    </OffcanvasContent>}
  </Offcanvas>
}
