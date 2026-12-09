import { useState } from 'react'
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Badge } from './Badge'
import { Button } from './Button'
import type { CategoryNode } from './CategoryMenuTree'

function exposedChildren(categories: readonly CategoryNode[]): CategoryNode[] {
  return categories.flatMap((category) => category.exposed ? [...(category.parentId && category.siteExposed ? [category] : []), ...exposedChildren(category.children)] : [])
}

function SortableItem({ category, index, count, onMove }: { category: CategoryNode; index: number; count: number; onMove: (direction: -1 | 1) => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: category.id })
  return <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`category-home-item${isDragging ? ' is-dragging' : ''}`}>
    <button ref={setActivatorNodeRef} type="button" className="category-home-handle" aria-label={`${category.name} 순서 드래그`} {...attributes} {...listeners}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="5" r="1.5"/><circle cx="15" cy="5" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="15" cy="19" r="1.5"/></svg></button>
    <span className="category-home-number">{String(index + 1).padStart(2, '0')}</span><span className="category-home-name">{category.name}</span>
    <div className="category-home-move"><Button variant="secondary" size="small" iconOnly disabled={index === 0} onClick={() => onMove(-1)} aria-label={`${category.name} 위로 이동`}>↑</Button><Button variant="secondary" size="small" iconOnly disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`${category.name} 아래로 이동`}>↓</Button></div>
  </li>
}

export function CategoryHomePreview({ categories, siteName }: { categories: readonly CategoryNode[]; siteName: string }) {
  const [initial] = useState(() => exposedChildren(categories).sort((a, b) => a.siteExposedOrder - b.siteExposedOrder))
  const [items, setItems] = useState(initial)
  const [message, setMessage] = useState('')
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
  const changed = items.some((item, index) => item.id !== initial[index]?.id)
  const move = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || to >= items.length) return
    setItems(arrayMove(items, from, to))
    setMessage(`${items[from].name} 항목을 ${to + 1}번째로 이동했습니다.`)
  }
  const onDragEnd = ({ active, over }: DragEndEvent) => { if (over) move(items.findIndex((item) => item.id === active.id), items.findIndex((item) => item.id === over.id)) }
  return <section className="category-home" aria-labelledby="category-home-title">
    <div className="category-home-heading"><div><p className="ws-eyebrow">HOME PREVIEW</p><h3 id="category-home-title">사이트 메인 미리보기</h3><p>메인 노출이 설정된 하위 카테고리의 순서를 살펴봅니다.</p></div><Badge variant="primary">시뮬레이션</Badge></div>
    <p className="category-home-notice">순서를 바꿔볼 수 있습니다. 변경 사항은 저장되거나 실제 사이트에 적용되지 않습니다.</p>
    {items.length ? <div className="category-home-layout"><div><div className="category-home-section-heading"><h4>노출 순서</h4><span>{items.length}개 항목</span></div><p className="category-home-hint">핸들을 드래그하거나 화살표로 순서를 변경하세요.</p><DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}><SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}><ol className="category-home-list">{items.map((category, index) => <SortableItem key={category.id} category={category} index={index} count={items.length} onMove={(direction) => move(index, index + direction)} />)}</ol></SortableContext></DndContext><p className="visually-hidden" role="status" aria-live="polite">{message}</p><div className="category-home-actions"><Button size="small" variant="secondary" disabled={!changed} onClick={() => { setItems(initial); setMessage('원래 순서로 되돌렸습니다.') }}>순서 되돌리기</Button></div></div><div className="category-home-preview"><div className="category-home-preview-header"><span>HOME</span><span>미리보기</span></div><strong>{siteName}</strong><p>카테고리 바로가기</p><ol>{items.map((item, index) => <li key={item.id}><span>{String(index + 1).padStart(2, '0')}</span><b>{item.name}</b><span aria-hidden="true">↗</span></li>)}</ol></div></div> : <div className="category-home-empty"><strong>메인에 노출할 카테고리가 없습니다</strong><p>메인 노출이 설정된 하위 카테고리가 있으면 여기에 표시됩니다.</p></div>}
  </section>
}
