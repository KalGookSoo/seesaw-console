import { useId, useState } from 'react'
import type { CategoryNode } from './CategoryMenuTree'
import { Alert } from './Alert'
import { Button } from './Button'
import { Dropdown } from './Dropdown'
import { FormField } from './FormField'
import { Switch } from './Switch'
import { Textarea } from './Textarea'

export function CategoryEditForm({ category, onCancel }: { category: CategoryNode; onCancel: () => void }) {
  const [draft, setDraft] = useState(category)
  const prefix = useId()
  return <form className="category-edit-form" onSubmit={(event) => event.preventDefault()}>
    <Alert variant="info" title="편집 화면 미리보기">입력한 내용은 저장되지 않습니다. 저장 기능을 연결한 후 사용할 수 있습니다.</Alert>
    <FormField label="카테고리 이름" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
    <div><label className="form-field-label" htmlFor={`${prefix}-description`}>설명</label><Textarea id={`${prefix}-description`} value={draft.description ?? ''} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={3} /></div>
    <div><label className="form-field-label" htmlFor={`${prefix}-type`}>유형</label><Dropdown id={`${prefix}-type`} layer="modal" value={draft.type} onValueChange={(value) => setDraft({ ...draft, type: value as CategoryNode['type'] })} options={[{ value: 'NONE', label: '메뉴 그룹' }, { value: 'STATIC_CONTENT', label: '페이지' }, { value: 'BOARD', label: '게시판' }, { value: 'QNA', label: '문의' }, { value: 'SCHEDULE', label: '일정' }, { value: 'STORE', label: '상점' }, { value: 'BUSINESS', label: '비즈니스' }]} /></div>
    <div className="category-edit-switch"><div><label htmlFor={`${prefix}-exposed`}>카테고리 노출</label><p>사이트에서 이 카테고리를 표시합니다.</p></div><Switch id={`${prefix}-exposed`} checked={draft.exposed} onChange={(event) => setDraft({ ...draft, exposed: event.target.checked })} /></div>
    <div className="category-edit-switch"><div><label htmlFor={`${prefix}-site-exposed`}>사이트 메인 노출</label><p>사이트 메인 화면에 카테고리를 표시합니다.</p></div><Switch id={`${prefix}-site-exposed`} checked={draft.siteExposed} onChange={(event) => setDraft({ ...draft, siteExposed: event.target.checked })} /></div>
    <FormField label="정렬 순서" type="number" min={0} value={draft.sequence} onChange={(event) => setDraft({ ...draft, sequence: Number(event.target.value) })} />
    {draft.siteExposed && <FormField label="메인 노출 순서" type="number" min={0} value={draft.siteExposedOrder} onChange={(event) => setDraft({ ...draft, siteExposedOrder: Number(event.target.value) })} />}
    <div className="category-edit-actions"><Button size="small" variant="secondary" onClick={onCancel}>취소</Button><Button size="small" disabled>변경 사항 저장</Button></div>
  </form>
}
