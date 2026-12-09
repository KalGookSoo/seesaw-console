import { useId, useState } from 'react'
import { Button } from './Button'
import { Badge } from './Badge'
import { Switch } from './Switch'
import type { CategoryAccess } from './CategoryMenuTree'

type Props = { categoryName: string; value: CategoryAccess; onSave: (value: CategoryAccess) => void | Promise<void>; previewOnly?: boolean; savedMessage?: string }
type Field = keyof CategoryAccess

export function PermissionSettings({ categoryName, value, onSave, previewOnly = false, savedMessage = '예시 권한을 저장했습니다.' }: Props) {
  const [draft, setDraft] = useState(value)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const prefix = useId()
  const changed = draft.userRead !== value.userRead || draft.userCreate !== value.userCreate || draft.anonymousRead !== value.anonymousRead
  const update = (field: Field, checked: boolean) => {
    if (field === 'userRead' && !checked && draft.anonymousRead) { setMessage('비로그인 읽기를 먼저 꺼야 일반 사용자 읽기를 끌 수 있습니다.'); return }
    if (field === 'anonymousRead' && checked && !draft.userRead) { setDraft({ ...draft, anonymousRead: true, userRead: true }); setMessage('비로그인 읽기를 허용하여 일반 사용자 읽기도 함께 허용했습니다.'); return }
    setDraft({ ...draft, [field]: checked }); setMessage('')
  }
  async function save() {
    setPending(true)
    try {
      await onSave(draft)
      setMessage(savedMessage)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '접근 권한을 저장하지 못했습니다.')
    } finally { setPending(false) }
  }
  const summary = draft.anonymousRead
    ? { title: '누구나 읽을 수 있습니다', description: draft.userCreate ? '방문자는 공개 글을 읽고, 회원은 글을 작성할 수 있습니다.' : '방문자와 회원은 공개 글을 읽을 수 있습니다. 회원의 새 글 작성은 허용되지 않습니다.' }
    : draft.userRead
      ? { title: '회원이 글을 읽을 수 있습니다', description: draft.userCreate ? '회원은 다른 회원의 글을 읽고 새 글을 작성할 수 있습니다.' : '회원은 다른 회원의 글을 읽을 수 있지만 새 글은 작성할 수 없습니다.' }
      : { title: '회원은 본인 글만 볼 수 있습니다', description: draft.userCreate ? '회원은 새 글을 작성하고 본인 글만 볼 수 있습니다. 비로그인 방문자에게는 글이 보이지 않습니다.' : '회원은 기존 본인 글만 볼 수 있으며 새 글은 작성할 수 없습니다.' }
  const control = (field: Field, label: string, description: string) => <div className="permission-control"><div><label htmlFor={`${prefix}-${field}`}>{label}</label><p id={`${prefix}-${field}-help`}>{description}</p></div><div className="permission-control-action"><span>{draft[field] ? '허용' : '허용 안 함'}</span><Switch id={`${prefix}-${field}`} disabled={pending} checked={draft[field]} onChange={(event) => update(field, event.target.checked)} aria-describedby={`${prefix}-${field}-help`} /></div></div>
  return <div className="permission-editor"><header className="permission-editor-heading"><div><span>ACCESS SETTINGS</span><h5>{categoryName}</h5><p>이 카테고리에만 적용됩니다. 상위 카테고리의 권한은 상속되지 않습니다.</p></div><Badge variant={changed ? 'warning' : 'neutral'} dot aria-live="polite">{changed ? '변경 사항 있음' : '변경 사항 없음'}</Badge></header><div className="permission-summary" aria-live="polite"><span className="permission-summary-icon" aria-hidden="true">✦</span><div><span>현재 선택한 접근 범위</span><strong>{summary.title}</strong><p>{summary.description}</p></div></div><div className="permission-role-grid"><section className="access-role permission-role"><div className="access-role-header"><span className="access-role-symbol" aria-hidden="true">●</span><div><h6>일반 사용자</h6><p>사이트에 가입한 회원</p></div></div>{control('userRead', '다른 회원의 글 읽기', '허용하면 이 카테고리의 다른 회원이 작성한 글을 볼 수 있습니다. 허용하지 않으면 본인 글만 볼 수 있습니다.')}{control('userCreate', '새 글 작성', '허용하면 이 카테고리에 새 글을 작성할 수 있습니다.')}<p className="permission-role-foot">사이트 회원은 위 설정이나 카테고리 불용 여부와 관계없이 본인 글을 조회·수정·삭제할 수 있습니다. 사이트 탈퇴 후에는 적용되지 않습니다.</p></section><section className="access-role permission-role"><div className="access-role-header"><span className="access-role-symbol access-role-symbol--guest" aria-hidden="true">◌</span><div><h6>비로그인 사용자</h6><p>로그인하지 않은 방문자</p></div></div>{control('anonymousRead', '공개 글 읽기', '허용하면 로그인하지 않아도 글을 볼 수 있으며 일반 사용자 읽기도 함께 허용됩니다.')}<div className="permission-fixed"><strong>새 글 작성</strong><span>허용 안 함 · 고정</span><p>비로그인 사용자는 글을 작성할 수 없습니다.</p></div></section></div><section className="access-admin permission-admin"><span className="access-admin-mark" aria-hidden="true">✦</span><div><h6>관리 역할 <span>고정</span></h6><p>최고관리자와 해당 사이트의 관리자·스태프는 모든 카테고리의 콘텐츠를 운영합니다. 카테고리와 권한 설정은 최고관리자와 관리자만 변경할 수 있습니다.</p></div></section><p className="permission-feedback" role="status" aria-live="polite">{message}</p><div className="permission-editor-actions"><Button variant="secondary" disabled={!changed || pending} onClick={() => { setDraft(value); setMessage('변경 사항을 되돌렸습니다.') }}>되돌리기</Button><Button disabled={!changed || previewOnly || pending} onClick={() => void save()}>{pending ? '저장 중…' : '변경 사항 저장'}</Button></div></div>
}
