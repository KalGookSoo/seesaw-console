import { useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Button } from '../components/Button'
import { FormField } from '../components/FormField'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'

export function AccountPage() {
  const { user, status, restore, setUser } = useSession()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [fieldError, setFieldError] = useState('')
  const [error, setError] = useState('')
  const passwordRef = useRef<HTMLInputElement>(null)
  async function extendExpiry() {
    if (pending) return
    setFieldError(''); setError('')
    if (!password.trim()) { setFieldError('현재 패스워드를 입력해 주세요.'); passwordRef.current?.focus(); return }
    setPending(true)
    try {
      const result = await request('/password-expiration/extend', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword: password }) })
      if (result.status === 401) { setPassword(''); setUser(null); return }
      if (result.status === 422) { setFieldError('현재 패스워드를 확인해 주세요.'); passwordRef.current?.focus(); return }
      if (!result.ok) { setError(result.status === 403 ? '만료일을 연장할 권한이 없습니다.' : '연장 결과를 확인하지 못했습니다. 계정 상태를 확인해 주세요.'); return }
      setPassword(''); setUser(null)
    } catch { setError('연장 결과를 확인하지 못했습니다. 연결 상태와 계정을 확인해 주세요.') }
    finally { setPending(false) }
  }
  if (status === 'loading') return <main className="public-placeholder"><p role="status">계정 정보를 확인하고 있습니다.</p></main>
  if (status === 'error') return <main className="public-placeholder"><h2>계정 정보를 확인하지 못했습니다</h2><button type="button" className="button button--secondary button--medium" onClick={() => void restore()}>다시 시도</button></main>
  if (!user) return <Navigate to="/sign-in" replace />
  return <main className="public-placeholder account-page"><span className="sign-in-form-eyebrow">MY ACCOUNT</span><h2>내 정보</h2><dl><div><dt>아이디</dt><dd>{user.username}</dd></div><div><dt>이메일</dt><dd>{user.email || '등록된 이메일이 없습니다.'}</dd></div><div><dt>권한</dt><dd>{user.authorities.includes('ROLE_ADMIN') ? '최고관리자' : '사이트별 권한은 워크스페이스에서 확인할 수 있습니다.'}</dd></div></dl><section className="account-detail-pending"><h3>패스워드 만료일 연장</h3><p>현재 패스워드를 확인한 후 만료일을 지금부터 6개월로 설정합니다.</p><Button variant="secondary" onClick={() => { setError(''); setFieldError(''); setOpen(true) }}>만료일 연장</Button></section><Modal open={open} onOpenChange={(next) => { if (!pending) { setOpen(next); if (!next) { setPassword(''); setFieldError(''); setError('') } } }}><ModalContent size="small" onInteractOutside={(event) => { if (pending) event.preventDefault() }} onEscapeKeyDown={(event) => { if (pending) event.preventDefault() }}><ModalTitle>패스워드 만료일 연장</ModalTitle><ModalDescription>현재 시점부터 6개월로 설정합니다. 기존 만료일이 더 늦으면 앞당겨질 수 있습니다. 모든 백오피스 세션이 종료되며 다시 로그인해야 합니다. 웹 세션은 유지됩니다.</ModalDescription><form noValidate onSubmit={(event) => { event.preventDefault(); void extendExpiry() }}><div className="modal-body"><FormField ref={passwordRef} label="현재 패스워드" type="password" autoComplete="current-password" required value={password} error={fieldError} onChange={(event) => { setPassword(event.target.value); setFieldError('') }} />{error && <p role="alert">{error}</p>}</div><div className="modal-actions"><Button type="submit" disabled={pending}>{pending ? '변경 중…' : '만료일 연장하기'}</Button></div></form></ModalContent></Modal></main>
}
