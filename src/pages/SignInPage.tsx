import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '../components/Button'
import { SignInForm } from '../components/SignInForm'
import { PasswordChangeForm } from '../components/PasswordChangeForm'
import { SiteList } from '../components/SiteList'
import { request, useSession } from '../auth/session'
import type { User } from '../auth/session'

type Profile = User
type Site = { id: string; name: string; domainName: string; description: string | null }
type Status = 'loading' | 'signed-out' | 'recommend' | 'change' | 'signed-in'
export function SignInPage() {
  const [status, setStatus] = useState<Status>('loading')
  const { user, status: sessionStatus, setUser, signOut: endSession } = useSession()
  const [sites, setSites] = useState<Site[]>([])
  const [sitesLoading, setSitesLoading] = useState(false)
  const [siteError, setSiteError] = useState('')
  const [passwordExpired, setPasswordExpired] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = user?.authorities.includes('ROLE_ADMIN') ?? false

  function enterWorkspace(profile: Profile) {
    setUser(profile)
    setStatus('signed-in')
    navigate(profile.authorities.includes('ROLE_ADMIN') ? '/' : '/workspace/sites', { replace: true })
  }

  useEffect(() => {
    if (status !== 'loading' || sessionStatus === 'loading') return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (sessionStatus === 'error') { setError('서버에서 인증 상태를 확인하지 못했습니다.'); setStatus('signed-out'); return }
    if (!user) { setStatus('signed-out'); if (location.pathname !== '/sign-in') navigate('/sign-in', { replace: true }); return }
    setStatus('signed-in')
    if (location.pathname === '/sign-in') navigate(user.authorities.includes('ROLE_ADMIN') ? '/' : '/workspace', { replace: true })
  }, [sessionStatus, user, status, location.pathname, navigate])

  async function loadSites() {
    setSitesLoading(true); setSiteError('')
    try {
      const result = await request('/sites')
      if (result.status === 401) { setUser(null); setStatus('signed-out'); navigate('/sign-in', { replace: true }); return }
      if (!result.ok) { setSiteError(result.status === 403 ? '사이트 목록을 조회할 권한이 없습니다.' : '사이트 목록을 불러오지 못했습니다.'); return }
      setSites(await result.json() as Site[])
    } catch { setSiteError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    finally { setSitesLoading(false) }
  }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (status === 'signed-in' && location.pathname.startsWith('/workspace')) void loadSites()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, location.pathname])

  async function signIn(credentials: { username: string; password: string }) {
    if (pending) return
    setPending(true); setError('')
    try {
      const result = await request('/sign-in', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(credentials) })
      if (result.status === 401) { setError('아이디 또는 패스워드를 확인해 주세요.'); return }
      if (!result.ok) { setError('인증 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'); return }
      const me = await request('/me')
      if (!me.ok) { setError('인증 상태를 확인하지 못했습니다. 다시 시도해 주세요.'); return }
      const profile = await me.json() as Profile
      setUser(profile)
      if (result.headers.get('X-Password-Change-Recommended') === 'true') { setPasswordExpired(result.headers.get('X-Password-Expired') === 'true'); setStatus('recommend') }
      else enterWorkspace(profile)
    } catch { setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    finally { setPending(false) }
  }
  function continueToWorkspace() {
    if (!user) return
    setStatus('signed-in')
    navigate(user.authorities.includes('ROLE_ADMIN') ? '/' : '/workspace/sites', { replace: true })
  }
  async function changePassword(values: { currentPassword: string; newPassword: string }) {
    if (pending) return
    setPending(true); setError('')
    try {
      const result = await request('/password/change', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      if (result.status === 401) { setError('현재 패스워드 또는 인증 상태를 확인해 주세요.'); return }
      if (!result.ok) { setError('패스워드를 변경하지 못했습니다. 다시 시도해 주세요.'); return }
      setUser(null); setStatus('signed-out'); navigate('/sign-in', { replace: true })
    } catch { setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    finally { setPending(false) }
  }
  async function signOut() {
    if (pending) return
    setPending(true); setError('')
    try {
      if (!await endSession()) { setError('Sign out을 완료하지 못했습니다. 다시 시도해 주세요.'); return }
      setUser(null); setSites([]); setStatus('signed-out'); navigate('/sign-in', { replace: true })
    } catch { setError('서버에 연결하지 못해 sign out을 완료하지 못했습니다.') }
    finally { setPending(false) }
  }
  const selectedId = location.pathname.match(/^\/workspace\/sites\/([^/]+)$/)?.[1]
  const selected = sites.find((site) => site.id === selectedId)
  return <main className="console-auth-page"><div className="console-auth-inner">{status === 'loading' ? <p role="status">인증 상태를 확인하고 있습니다.</p> : status === 'signed-out' ? <><SignInForm pending={pending} error={error === '아이디 또는 패스워드를 확인해 주세요.' ? error : undefined} onSubmit={signIn} />{error && error !== '아이디 또는 패스워드를 확인해 주세요.' && <p className="console-auth-error" role="alert">{error}</p>}</> : status === 'recommend' ? <section className="password-recommendation"><span className="sign-in-form-eyebrow">ACCOUNT SECURITY</span><h2>패스워드를 확인해 주세요</h2><p>{passwordExpired ? '패스워드가 만료되었습니다. 새로운 패스워드로 변경하는 것을 권장합니다.' : '패스워드 만료일이 한 달 이내입니다. 새로운 패스워드로 변경하는 것을 권장합니다.'}</p><div className="password-recommendation-actions"><Button onClick={() => setStatus('change')}>변경하기</Button><Button variant="secondary" onClick={continueToWorkspace}>다음에 변경하기</Button></div></section> : status === 'change' ? <PasswordChangeForm pending={pending} error={error} onSubmit={changePassword} onCancel={() => { setError(''); setStatus('recommend') }} /> : <section className="password-recommendation"><span className="sign-in-form-eyebrow">SEESAW WORKSPACE</span><h2>{user?.username}님, 안녕하세요</h2>{selectedId ? sitesLoading ? <p role="status">사이트 권한을 확인하고 있습니다.</p> : siteError ? <p role="alert">{siteError}</p> : selected ? <><h3>{selected.name}</h3><p>사이트 관리 화면을 준비하고 있습니다.</p><Button variant="secondary" onClick={() => navigate('/workspace/sites')}>사이트 전환</Button></> : <><p>접근 가능한 사이트가 아닙니다.</p><Button variant="secondary" onClick={() => navigate('/workspace/sites')}>사이트 목록</Button></> : <SiteList variant={isAdmin ? "admin" : "assigned"} sites={sites.map((site) => ({ id: site.id, name: site.name, domain: site.domainName, description: site.description, role: isAdmin ? '최고관리자' : '운영 권한' }))} loading={sitesLoading} error={siteError} onRetry={loadSites} onSelect={(id) => navigate(`/workspace/sites/${id}`)} />}{error && <p role="alert">{error}</p>}<Button variant="secondary" disabled={pending} onClick={signOut}>{pending ? '처리 중…' : 'Sign out'}</Button></section>}</div></main>
}
