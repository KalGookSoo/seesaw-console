import { useId, useRef, useState } from 'react'
import type { CategoryNode } from './CategoryMenuTree'
import { Alert } from './Alert'
import { Button } from './Button'
import { Dropdown } from './Dropdown'
import { FormField } from './FormField'
import { Switch } from './Switch'
import { Textarea } from './Textarea'
import { useToast } from './ToastContext'

/** 페이지(STATIC_CONTENT) 카테고리에 연결할 수 있는 정적 페이지 */
export type StaticPageOption = Readonly<{ id: string; title: string; slug: string; published: boolean }>

const NO_PAGE = 'none'

export function CategoryEditForm({ category, staticPages, onCancel, onSave, submitLabel = '변경 사항 저장' }: { category: CategoryNode; staticPages?: readonly StaticPageOption[]; onCancel: () => void; onSave?: (draft: CategoryNode) => Promise<void>; submitLabel?: string }) {
  const [draft, setDraft] = useState(category)
  const prefix = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const { showToast } = useToast()
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!draft.name.trim()) nameRef.current?.focus()
    if (!onSave || pending || !draft.name.trim() || draft.name.length > 255 || (draft.description?.length ?? 0) > 255 || !Number.isInteger(draft.sequence) || draft.sequence < 0 || !Number.isInteger(draft.siteExposedOrder) || draft.siteExposedOrder < 0) return
    setPending(true)
    try {
      await onSave({ ...draft, name: draft.name.trim() })
      showToast({ variant: 'success', title: '카테고리 정보를 저장했습니다.' })
    } catch (error) {
      showToast({ variant: 'danger', title: '카테고리를 저장하지 못했습니다.', description: error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.' })
    } finally { setPending(false) }
  }
  return <form className="category-edit-form" onSubmit={(event) => void submit(event)} noValidate>
    {!onSave && <Alert variant="info" title="편집 화면 미리보기">입력한 내용은 저장되지 않습니다. 저장 기능을 연결한 후 사용할 수 있습니다.</Alert>}
    <FormField ref={nameRef} label="카테고리 이름" maxLength={255} disabled={pending} error={submitted && !draft.name.trim() ? '카테고리 이름을 입력해 주세요.' : undefined} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
    <div><label className="form-field-label" htmlFor={`${prefix}-description`}>설명</label><Textarea id={`${prefix}-description`} maxLength={255} disabled={pending} value={draft.description ?? ''} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={3} /></div>
    <div><label className="form-field-label" htmlFor={`${prefix}-type`}>유형</label><Dropdown id={`${prefix}-type`} layer="modal" disabled={pending} value={draft.type} onValueChange={(value) => setDraft({ ...draft, type: value as CategoryNode['type'] })} options={[{ value: 'NONE', label: '메뉴 그룹' }, { value: 'STATIC_CONTENT', label: '페이지' }, { value: 'BOARD', label: '게시판' }, { value: 'QNA', label: '문의' }, { value: 'SCHEDULE', label: '일정' }, { value: 'STORE', label: '상점' }, { value: 'BUSINESS', label: '비즈니스' }]} /></div>
    {draft.type === 'STATIC_CONTENT' && staticPages && <div><label className="form-field-label" htmlFor={`${prefix}-static-page`}>연결할 페이지</label><Dropdown id={`${prefix}-static-page`} layer="modal" disabled={pending} value={draft.staticPageId ?? NO_PAGE} onValueChange={(value) => setDraft({ ...draft, staticPageId: value === NO_PAGE ? null : value })} options={[{ value: NO_PAGE, label: '연결 안 함 (기존 페이지 글 표시)' }, ...staticPages.map((page) => ({ value: page.id, label: `${page.title} (/${page.slug})${page.published ? '' : ' · 미게시'}` }))]} /><p className="form-field-hint">미게시 페이지를 연결하면 게시하기 전까지 사이트에 내용이 표시되지 않습니다.</p></div>}
    <div className="category-edit-switch"><div><label htmlFor={`${prefix}-exposed`}>카테고리 노출</label><p>사이트에서 이 카테고리를 표시합니다.</p></div><Switch id={`${prefix}-exposed`} disabled={pending} checked={draft.exposed} onChange={(event) => setDraft({ ...draft, exposed: event.target.checked })} /></div>
    <div className="category-edit-switch"><div><label htmlFor={`${prefix}-site-exposed`}>사이트 메인 노출</label><p>사이트 메인 화면에 카테고리를 표시합니다.</p></div><Switch id={`${prefix}-site-exposed`} disabled={pending} checked={draft.siteExposed} onChange={(event) => setDraft({ ...draft, siteExposed: event.target.checked })} /></div>
    <FormField label="정렬 순서" type="number" min={0} required disabled={pending} error={submitted && (!Number.isInteger(draft.sequence) || draft.sequence < 0) ? '0 이상의 정수를 입력해 주세요.' : undefined} value={Number.isNaN(draft.sequence) ? '' : draft.sequence} onChange={(event) => setDraft({ ...draft, sequence: event.target.value === '' ? NaN : Number(event.target.value) })} />
    {draft.siteExposed && <FormField label="메인 노출 순서" type="number" min={0} required disabled={pending} error={submitted && (!Number.isInteger(draft.siteExposedOrder) || draft.siteExposedOrder < 0) ? '0 이상의 정수를 입력해 주세요.' : undefined} value={Number.isNaN(draft.siteExposedOrder) ? '' : draft.siteExposedOrder} onChange={(event) => setDraft({ ...draft, siteExposedOrder: event.target.value === '' ? NaN : Number(event.target.value) })} />}
    <div className="category-edit-actions"><Button size="small" variant="secondary" disabled={pending} onClick={onCancel}>취소</Button><Button size="small" type="submit" disabled={!onSave || pending}>{pending ? '저장 중…' : submitLabel}</Button></div>
  </form>
}
