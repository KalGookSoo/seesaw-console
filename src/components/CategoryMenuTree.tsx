import { useRef, useState } from 'react'
import { Offcanvas, OffcanvasContent, OffcanvasDescription, OffcanvasTitle } from './Offcanvas'

type CategoryType = 'NONE' | 'STATIC_CONTENT' | 'BOARD' | 'QNA' | 'SCHEDULE' | 'STORE' | 'BUSINESS'
export type CategoryNode = Readonly<{ id: string; name: string; type: CategoryType; parentId: string | null; children: readonly CategoryNode[]; exposed: boolean; siteExposed: boolean; sequence: number; siteExposedOrder: number; description: string | null; url: string }>

const typeNames: Record<CategoryType, string> = { NONE: '메뉴 그룹', STATIC_CONTENT: '페이지', BOARD: '게시판', QNA: '문의', SCHEDULE: '일정', STORE: '상점', BUSINESS: '비즈니스' }

export function CategoryMenuTree({ categories }: { categories: readonly CategoryNode[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(categories.map((item) => item.id)))
  const [selected, setSelected] = useState<CategoryNode | null>(null)
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const toggle = (id: string) => setExpanded((previous) => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next })
  const renderNodes = (nodes: readonly CategoryNode[]) => <ul className="category-tree-list">{[...nodes].sort((a, b) => a.sequence - b.sequence).map((node) => <li key={node.id}>
    <div className="category-tree-row">
      {node.children.length > 0 ? <button className="category-tree-toggle" type="button" aria-label={`${node.name} 하위 항목`} aria-expanded={expanded.has(node.id)} onClick={() => toggle(node.id)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={expanded.has(node.id) ? 'M5 8l5 5 5-5' : 'M8 5l5 5-5 5'} /></svg></button> : <span className="category-tree-indent" aria-hidden="true" />}
      <button type="button" className="category-tree-select" aria-haspopup="dialog" onClick={(event) => { trigger.current = event.currentTarget; setSelected(node); setOpen(true) }}><span className="category-tree-icon" aria-hidden="true">{node.children.length ? '▤' : '◈'}</span><span className="category-tree-name">{node.name}</span><span className="category-tree-type">{typeNames[node.type]}</span>{!node.exposed && <span className="category-tree-hidden">비노출</span>}</button>
    </div>
    {node.children.length > 0 && expanded.has(node.id) && renderNodes(node.children)}
  </li>)}</ul>
  return <Offcanvas open={open} onOpenChange={setOpen}><section className="category-tree-panel" aria-label="카테고리 목록"><div className="category-tree-heading"><div><strong>카테고리 구조</strong><p>항목을 선택해 설정을 확인하세요.</p></div><span>최상위 {categories.length}개</span></div>{categories.length ? renderNodes(categories) : <p className="category-tree-empty">등록된 카테고리가 없습니다.</p>}</section>
    {selected && <OffcanvasContent className="category-tree-detail" onCloseAutoFocus={(event) => { event.preventDefault(); trigger.current?.focus() }}>
      <span className="category-tree-eyebrow">CATEGORY DETAILS</span><OffcanvasTitle>{selected.name}</OffcanvasTitle><OffcanvasDescription>{selected.description || '등록된 설명이 없습니다.'}</OffcanvasDescription>
      <dl><div><dt>유형</dt><dd>{typeNames[selected.type]}</dd></div><div><dt>카테고리 노출</dt><dd>{selected.exposed ? '노출' : '비노출'}</dd></div><div><dt>사이트 메인 노출</dt><dd>{selected.siteExposed ? '노출' : '비노출'}</dd></div><div><dt>정렬 순서</dt><dd>{selected.sequence}</dd></div>{selected.siteExposed && <div><dt>메인 노출 순서</dt><dd>{selected.siteExposedOrder}</dd></div>}</dl>
    </OffcanvasContent>}
  </Offcanvas>
}
