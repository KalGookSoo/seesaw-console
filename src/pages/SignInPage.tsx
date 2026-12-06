import { useEffect, useState } from 'react'
import { Button } from '../components/Button'
import { SignInForm } from '../components/SignInForm'
import { PasswordChangeForm } from '../components/PasswordChangeForm'

type User = { username: string; authorities: string[] }
type Status = 'loading' | 'signed-out' | 'recommend' | 'change' | 'signed-in'
const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
const headers = { 'X-Seesaw-Client': 'backoffice' }

async function request(path: string, init: RequestInit = {}) {
  return fetch(`${base}/api/backoffice${path}`, { ...init, credentials: 'include', headers: { ...headers, ...init.headers }, signal: AbortSignal.timeout(15000) })
}

export function SignInPage() {
  const [status, setStatus] = useState<Status>('loading')
  const [user, setUser] = useState<User | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    async function restore() {
      try {
        let result = await request('/me')
        if (result.status === 401) {
          const refresh = await request('/token/refresh', { method: 'POST' })
          if (refresh.ok) result = await request('/me')
          else if (refresh.status !== 401) throw new Error('서버에서 인증 상태를 확인하지 못했습니다.')
        }
        if (!active) return
        if (result.ok) { setUser(await result.json()); setStatus('signed-in') }
        else if (result.status === 401) setStatus('signed-out')
        else { setError('서버에서 인증 상태를 확인하지 못했습니다.'); setStatus('signed-out') }
      } catch { if (active) { setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.'); setStatus('signed-out') } }
    }
    void restore()
    return () => { active = false }
  }, [])
  async function signIn(credentials: { username: string; password: string }) {
    if (pending) return
    setPending(true); setError('')
    try {
      const result = await request('/sign-in', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(credentials) })
      if (result.status === 401) { setError('아이디 또는 패스워드를 확인해 주세요.'); return }
      if (!result.ok) { setError('인증 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'); return }
      const me = await request('/me')
      if (!me.ok) { setError('인증 상태를 확인하지 못했습니다. 다시 시도해 주세요.'); return }
      setUser(await me.json()); setStatus('recommend')
    } catch { setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    finally { setPending(false) }
  }
  async function changePassword(values: { currentPassword: string; newPassword: string }) {
    if (pending) return
    setPending(true); setError('')
    try {
      const result = await request('/password/change', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      if (result.status === 401) { setError('현재 패스워드 또는 인증 상태를 확인해 주세요.'); return }
      if (!result.ok) { setError('패스워드를 변경하지 못했습니다. 다시 시도해 주세요.'); return }
      setUser(null); setStatus('signed-out')
    } catch { setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    finally { setPending(false) }
  }
  async function signOut() {
    if (pending) return
    setPending(true); setError('')
    try {
      const result = await request('/sign-out', { method: 'POST' })
      if (!result.ok) { setError('Sign out을 완료하지 못했습니다. 다시 시도해 주세요.'); return }
      setUser(null); setStatus('signed-out')
    } catch { setError('서버에 연결하지 못해 sign out을 완료하지 못했습니다.') }
    finally { setPending(false) }
  }
  return <main className="console-auth-page"><div className="console-auth-inner">{status === 'loading' ? <p role="status">인증 상태를 확인하고 있습니다.</p> : status === 'signed-out' ? <><SignInForm pending={pending} error={error === '아이디 또는 패스워드를 확인해 주세요.' ? error : undefined} onSubmit={signIn} />{error && error !== '아이디 또는 패스워드를 확인해 주세요.' && <p className="console-auth-error" role="alert">{error}</p>}</> : status === 'recommend' ? <section className="password-recommendation"><span className="sign-in-form-eyebrow">ACCOUNT SECURITY</span><h2>패스워드를 확인해 주세요</h2><p>발급받은 패스워드를 사용 중이라면 새로운 패스워드로 변경하는 것을 권장합니다.</p><div className="password-recommendation-actions"><Button onClick={() => setStatus('change')}>패스워드 변경</Button><Button variant="secondary" onClick={() => setStatus('signed-in')}>나중에</Button></div></section> : status === 'change' ? <PasswordChangeForm pending={pending} error={error} onSubmit={changePassword} onCancel={() => { setError(''); setStatus('recommend') }} /> : <section className="password-recommendation"><span className="sign-in-form-eyebrow">SEESAW WORKSPACE</span><h2>{user?.username}님, 안녕하세요</h2><p>워크스페이스와 사이트 선택 화면을 준비하고 있습니다.</p>{error && <p role="alert">{error}</p>}<Button variant="secondary" disabled={pending} onClick={signOut}>{pending ? '처리 중…' : 'Sign out'}</Button></section>}</div></main>
}
