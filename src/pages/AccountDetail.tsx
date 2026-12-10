import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Badge } from '../components/Badge'
import { AccountLinkedSites } from './AccountLinkedSites'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs'
import { PasswordIssuanceResult } from '../components/PasswordIssuanceResult'
import { Modal, ModalContent, ModalTitle, ModalDescription } from '../components/Modal'

type Account = { id: string; username: string; name: string | null; email: string | null; locked: boolean; lockedDate: string | null; expired: boolean; expiredDate: string | null; passwordConfigured: boolean; passwordExpired: boolean; credentialsExpiredDate: string | null; createdDate: string | null }
function date(value: string | null) { return value ? value.replace('T', ' ').slice(0, 16) : '설정되지 않음' }
export function AccountDetail({ accountId }: { accountId: string }) {
  const { user, setUser } = useSession()
  const navigate = useNavigate()
  const [account, setAccount] = useState<Account | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [issuanceOpen, setIssuanceOpen] = useState(false)
  const [issuedPassword, setIssuedPassword] = useState('')
  const [issuing, setIssuing] = useState(false)
  const [issueError, setIssueError] = useState('')
  const [expiryOpen, setExpiryOpen] = useState(false)
  const [extendingExpiry, setExtendingExpiry] = useState(false)
  const [expiryError, setExpiryError] = useState('')
  const [expiryUpdated, setExpiryUpdated] = useState(false)
  async function extendExpiry() {
    setExtendingExpiry(true); setExpiryError('')
    try {
      const result = await request(`/accounts/${encodeURIComponent(accountId)}/password-expiration/extend`, { method: 'POST' })
      if (result.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!result.ok) {
        setExpiryError(result.status === 403 ? '만료일을 연장할 권한이 없습니다.' : result.status === 404 ? '계정을 찾을 수 없습니다.' : result.status === 409 ? '패스워드가 설정되지 않았습니다. 임시 패스워드를 발급해 주세요.' : '연장 결과를 확인하지 못했습니다. 계정 상태를 확인해 주세요.')
        return
      }
      const updated = await result.json() as { expiresAt: string }
      if (account?.username === user?.username) { setUser(null); navigate('/sign-in', { replace: true }); return }
      setAccount((current) => current ? { ...current, passwordExpired: false, credentialsExpiredDate: updated.expiresAt } : current)
      setExpiryOpen(false); setExpiryUpdated(true)
    } catch { setExpiryError('연장 결과를 확인하지 못했습니다. 연결 상태와 계정을 확인해 주세요.') }
    finally { setExtendingExpiry(false) }
  }
  const [sessionsOpen, setSessionsOpen] = useState(false)
  const [endingSessions, setEndingSessions] = useState(false)
  const [sessionsError, setSessionsError] = useState('')
  const [sessionsEnded, setSessionsEnded] = useState(false)
  async function invalidateSessions() {
    setEndingSessions(true); setSessionsError('')
    try {
      const result = await request(`/accounts/${encodeURIComponent(accountId)}/sessions/invalidate`, { method: 'POST' })
      if (result.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!result.ok) {
        setSessionsError(result.status === 403 ? '세션을 종료할 권한이 없습니다.' : result.status === 404 ? '계정을 찾을 수 없습니다.' : '종료 결과를 확인하지 못했습니다. 계정 상태를 확인해 주세요.')
        return
      }
      if (account?.username === user?.username) { setUser(null); navigate('/sign-in', { replace: true }); return }
      setSessionsOpen(false); setSessionsEnded(true)
    } catch { setSessionsError('종료 결과를 확인하지 못했습니다. 연결 상태와 계정을 확인해 주세요.') }
    finally { setEndingSessions(false) }
  }
  async function issuePassword() {
    setIssuing(true); setIssueError('')
    try {
      const result = await request(`/accounts/${encodeURIComponent(accountId)}/temporary-password`, { method: 'POST', cache: 'no-store' })
      if (!result.ok) {
        setIssueError(result.status === 401 ? '인증이 만료되었습니다. 다시 로그인해 주세요.' : result.status === 403 ? '패스워드를 발급할 권한이 없습니다.' : result.status === 404 ? '계정을 찾을 수 없습니다.' : '발급 결과를 확인하지 못했습니다. 계정 상태를 확인한 후 다시 시도해 주세요.')
        return
      }
      const issued = await result.json() as { password: string; expiresAt: string }
      setIssuedPassword(issued.password)
      setAccount((current) => current ? { ...current, passwordConfigured: true, passwordExpired: false, credentialsExpiredDate: issued.expiresAt } : current)
    } catch { setIssueError('발급 결과를 확인하지 못했습니다. 연결 상태와 계정 상태를 확인한 후 다시 시도해 주세요.') }
    finally { setIssuing(false) }
  }
  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true); setError(''); setAccount(null)
      try {
        const result = await request(`/accounts/${encodeURIComponent(accountId)}`)
        if (!active) return
        if (result.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!result.ok) { setError(result.status === 404 ? '계정을 찾을 수 없습니다.' : result.status === 403 ? '계정 상세를 조회할 권한이 없습니다.' : '계정 정보를 불러오지 못했습니다. 다시 시도해 주세요.'); return }
        const value = await result.json() as Account
        if (active) setAccount(value)
      } catch (cause) { if (active) setError(cause instanceof Error && cause.name === 'TimeoutError' ? '요청 시간이 초과되었습니다. 다시 시도해 주세요.' : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
      finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false }
  }, [accountId, retry, navigate, setUser])
  return <div className="account-detail"><div className="ws-breadcrumb">전역 관리 <span>/</span> <Link to="/workspace/accounts">계정 관리</Link> <span>/</span> 계정 상세</div>{loading ? <p role="status">계정 정보를 불러오고 있습니다.</p> : error ? <section className="account-detail-state" role="alert"><h2>계정 정보를 확인할 수 없습니다</h2><p>{error}</p><div><Button variant="secondary" onClick={() => setRetry((value) => value + 1)}>다시 시도</Button><Link className="button button--secondary button--medium" to="/workspace/accounts">목록으로</Link></div></section> : account && <><div className="account-detail-header"><div><p className="ws-eyebrow">ACCOUNT DETAIL</p><h2>{account.username}</h2><p>{account.name || '이름 미등록'} · {account.email || '이메일 미등록'}</p></div><div className="account-detail-badges"><Badge variant={account.locked ? 'warning' : 'success'} dot>{account.locked ? '잠김' : '잠금 없음'}</Badge><Badge variant={account.expired ? 'warning' : 'success'} dot>{account.expired ? '계정 만료' : '계정 유효'}</Badge></div></div><Tabs defaultValue="profile" className="account-detail-tabs"><TabsList aria-label="계정 상세 메뉴"><TabsTrigger value="profile">계정 정보</TabsTrigger><TabsTrigger value="security">인증 및 보안</TabsTrigger><TabsTrigger value="sites">연결된 사이트</TabsTrigger></TabsList><TabsContent value="profile" className="account-detail-panel"><div className="account-detail-profile"><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">PROFILE</p><h3>계정 정보</h3></div></div><dl><div><dt>아이디</dt><dd>{account.username}</dd></div><div><dt>이름</dt><dd>{account.name || '등록되지 않음'}</dd></div><div><dt>이메일</dt><dd>{account.email || '등록되지 않음'}</dd></div><div><dt>가입 일시</dt><dd>{date(account.createdDate)}</dd></div></dl></section><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">ACCOUNT STATUS</p><h3>계정 상태</h3></div></div><dl><div><dt>잠금 상태</dt><dd>{account.locked ? '잠김' : '잠금 없음'}</dd></div><div><dt>잠금 해제 일시</dt><dd>{date(account.lockedDate)}</dd></div><div><dt>계정 만료 상태</dt><dd>{account.expired ? '만료됨' : '유효'}</dd></div><div><dt>계정 만료 일시</dt><dd>{date(account.expiredDate)}</dd></div></dl></section></div></TabsContent><TabsContent value="security" className="account-detail-panel"><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">SECURITY</p><h3>인증 및 패스워드</h3></div><Badge variant={account.passwordConfigured ? 'primary' : 'neutral'}>{account.passwordConfigured ? '설정됨' : '미설정'}</Badge></div><dl><div><dt>백오피스 패스워드</dt><dd>{account.passwordConfigured ? '설정됨' : '설정되지 않음'}</dd></div><div><dt>패스워드 만료 일시</dt><dd>{account.passwordConfigured ? date(account.credentialsExpiredDate) : '패스워드 미설정'}</dd></div><div><dt>패스워드 만료 상태</dt><dd>{!account.passwordConfigured ? '미설정' : !account.credentialsExpiredDate ? '만료일 없음' : account.passwordExpired ? '만료됨' : '유효'}</dd></div></dl><div className="account-detail-pending"><strong>패스워드 만료일 연장</strong><p>{account.passwordConfigured ? '현재 시점부터 6개월로 설정하고 백오피스 세션을 종료합니다.' : '먼저 임시 패스워드를 발급해 주세요.'}</p><Button size="small" variant="secondary" disabled={!account.passwordConfigured} onClick={() => { setExpiryError(''); setExpiryUpdated(false); setExpiryOpen(true) }}>만료일 연장</Button>{expiryUpdated && <Alert className="operation-result" variant="success" title="패스워드 만료일을 변경했습니다." role="status" onDismiss={() => setExpiryUpdated(false)} />}</div><Modal open={expiryOpen} onOpenChange={(open) => { if (!extendingExpiry) setExpiryOpen(open) }}><ModalContent size="small" onInteractOutside={(event) => { if (extendingExpiry) event.preventDefault() }} onEscapeKeyDown={(event) => { if (extendingExpiry) event.preventDefault() }}><ModalTitle>패스워드 만료일 연장</ModalTitle><ModalDescription><strong>{account.username}</strong> 계정의 만료일을 현재부터 6개월 후로 설정합니다. 기존 만료일이 더 늦으면 앞당겨질 수 있습니다. 백오피스 세션은 종료되고 웹 세션은 유지됩니다.{account.username === user?.username && ' 현재 사용 중인 세션도 종료되어 다시 로그인해야 합니다.'}</ModalDescription>{expiryError && <div className="modal-body"><p role="alert">{expiryError}</p></div>}<div className="modal-actions"><Button disabled={extendingExpiry} onClick={() => void extendExpiry()}>{extendingExpiry ? '변경 중…' : '만료일 변경하기'}</Button></div></ModalContent></Modal><div className="account-detail-pending"><strong>임시 패스워드 발급</strong><p>발급 후 직접 전달해 주세요. 기존 백오피스 세션은 종료됩니다.</p><Button size="small" onClick={() => { setIssueError(''); setIssuanceOpen(true) }}>{account.passwordConfigured ? '임시 패스워드 재발급' : '임시 패스워드 발급'}</Button></div><Modal open={issuanceOpen} onOpenChange={(open) => { if (!issuing) { setIssuanceOpen(open); if (!open) setIssuedPassword('') } }}><ModalContent size="small" onInteractOutside={(event) => { if (issuing) event.preventDefault() }} onEscapeKeyDown={(event) => { if (issuing) event.preventDefault() }}><ModalTitle>임시 패스워드 발급</ModalTitle><ModalDescription>{issuedPassword ? '발급한 패스워드를 안전하게 전달해 주세요.' : '발급하면 기존 패스워드와 백오피스 세션이 무효화됩니다.'}</ModalDescription>{issuedPassword ? <PasswordIssuanceResult username={account.username} password={issuedPassword} onClose={() => { setIssuedPassword(''); setIssuanceOpen(false) }} /> : <><div className="modal-body"><p>패스워드 만료일은 발급 시점부터 한 달입니다.</p>{issueError && <p role="alert">{issueError}</p>}</div><div className="modal-actions"><Button disabled={issuing} onClick={() => void issuePassword()}>{issuing ? '발급 중…' : '발급하기'}</Button></div></>}</ModalContent></Modal><div className="account-detail-pending"><strong>백오피스 세션 종료</strong><p>모든 기기의 백오피스 세션을 종료합니다. 웹 세션은 유지됩니다.</p><Button size="small" variant="secondary" onClick={() => { setSessionsError(''); setSessionsEnded(false); setSessionsOpen(true) }}>세션 강제 종료</Button>{sessionsEnded && <Alert className="operation-result" variant="success" title="백오피스 세션을 종료했습니다." role="status" onDismiss={() => setSessionsEnded(false)} />}</div><Modal open={sessionsOpen} onOpenChange={(open) => { if (!endingSessions) setSessionsOpen(open) }}><ModalContent size="small" onInteractOutside={(event) => { if (endingSessions) event.preventDefault() }} onEscapeKeyDown={(event) => { if (endingSessions) event.preventDefault() }}><ModalTitle>백오피스 세션 강제 종료</ModalTitle><ModalDescription><strong>{account.username}</strong> 계정의 모든 기기에서 백오피스 세션을 종료합니다. 웹 세션은 유지됩니다.{account.username === user?.username && ' 현재 사용 중인 세션도 종료되어 다시 로그인해야 합니다.'}</ModalDescription>{sessionsError && <div className="modal-body"><p role="alert">{sessionsError}</p></div>}<div className="modal-actions"><Button disabled={endingSessions} onClick={() => void invalidateSessions()}>{endingSessions ? '종료 중…' : '세션 종료하기'}</Button></div></ModalContent></Modal></section></TabsContent><TabsContent value="sites" className="account-detail-panel"><AccountLinkedSites key={accountId} accountId={accountId} username={account.username} /></TabsContent></Tabs><Link className="button button--secondary button--medium account-detail-back" to="/workspace/accounts">목록으로</Link></>}</div>
}
