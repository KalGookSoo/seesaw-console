import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { SearchField } from '../components/SearchField'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'

type Site = { id: string; name: string; domain: string | null; roles: string[] }
const labels: Record<string, string> = { ROLE_USER: '일반 회원', ROLE_MANAGER: '사이트 관리자', ROLE_STAFF: '운영 스태프' }

export function AccountLinkedSites({ accountId, username }: { accountId: string; username: string }) {
  const { setUser } = useSession()
  const navigate = useNavigate()
  const [sites, setSites] = useState<Site[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [searchKey, setSearchKey] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState<Site | null>(null)
  const [pending, setPending] = useState(false)
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true); setError('')
      try {
        const response = await request(`/accounts/${encodeURIComponent(accountId)}/sites`)
        if (!active) return
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(response.status === 403 ? '연결된 사이트를 조회할 권한이 없습니다.' : response.status === 404 ? '계정을 찾을 수 없습니다.' : '연결된 사이트를 불러오지 못했습니다.'); return }
        const data = await response.json() as Site[]
        if (active) setSites(data)
      } catch { if (active) setError('서버에 연결하지 못했습니다. 다시 시도해 주세요.') }
      finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false }
  }, [accountId, attempt, navigate, setUser])
  async function changeStaff() {
    if (!selected || pending) return
    const revoke = selected.roles.includes('ROLE_STAFF')
    setPending(true); setActionError('')
    try {
      const result = await request(`/sites/${encodeURIComponent(selected.id)}/members/${encodeURIComponent(accountId)}/staff`, { method: revoke ? 'DELETE' : 'PUT' })
      if (result.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!result.ok) { setActionError(result.status === 403 ? '역할을 변경할 권한이 없습니다.' : result.status === 409 ? '해당 사이트의 회원 상태를 확인해 주세요.' : '변경 결과를 확인하지 못했습니다. 다시 조회해 주세요.'); return }
      setSelected(null); setSuccess(revoke ? '스태프 역할을 회수했습니다.' : '스태프 역할을 부여했습니다.'); setAttempt((value) => value + 1)
    } catch { setActionError('변경 결과를 확인하지 못했습니다. 연결 상태와 역할을 확인해 주세요.') }
    finally { setPending(false) }
  }
  const visible = sites.filter((site) => `${site.name} ${site.domain ?? ''}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  return <section className="account-detail-card" aria-label="연결된 사이트"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">SITES &amp; ROLES</p><h3>연결된 사이트</h3><p>사이트별 회원 및 운영 역할을 확인합니다.</p></div></div>{loading ? <p role="status">사이트를 불러오고 있습니다.</p> : error ? <div role="alert"><p>{error}</p><Button variant="secondary" size="small" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button></div> : <><div className="account-sites-search"><SearchField key={searchKey} label="연결 사이트 검색" placeholder="사이트 이름 또는 주소" onSearch={setQuery} /></div>{success && <Alert className="operation-result" variant="success" title={success} role="status" onDismiss={() => setSuccess('')} />}{visible.length ? <ul className="role-context-list">{visible.map((site) => <li key={site.id} className="role-context-row"><div className="role-context-info"><strong>{site.name}</strong>{site.domain && <small>{site.domain}</small>}<div className="role-context-badges">{site.roles.map((role) => <Badge key={role} variant={role === 'ROLE_USER' ? 'neutral' : 'primary'}>{labels[role] ?? role}</Badge>)}</div></div>{site.roles.includes('ROLE_USER') && <Button variant="secondary" size="small" onClick={() => { setActionError(''); setSuccess(''); setSelected(site) }} aria-label={`${site.name} 스태프 ${site.roles.includes('ROLE_STAFF') ? '회수' : '부여'}`}>{site.roles.includes('ROLE_STAFF') ? '스태프 회수' : '스태프 부여'}</Button>}</li>)}</ul> : <div className="account-sites-empty" role="status"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 4 4" /></svg><strong>{query ? '검색 결과가 없습니다.' : '연결된 사이트가 없습니다.'}</strong><p>{query ? '사이트 이름이나 주소를 다시 확인해 주세요.' : '이 계정에 사이트가 연결되면 여기에 표시됩니다.'}</p>{query && <Button variant="secondary" size="small" onClick={() => { setQuery(''); setSearchKey((value) => value + 1) }}>검색 초기화</Button>}</div>}</>}<Modal open={!!selected} onOpenChange={(open) => { if (!open && !pending) setSelected(null) }}><ModalContent size="small" onInteractOutside={(event) => { if (pending) event.preventDefault() }} onEscapeKeyDown={(event) => { if (pending) event.preventDefault() }}><ModalTitle>스태프 역할 {selected?.roles.includes('ROLE_STAFF') ? '회수' : '부여'}</ModalTitle><ModalDescription>{username} 계정의 {selected?.name} 스태프 역할을 {selected?.roles.includes('ROLE_STAFF') ? '회수합니다. 일반 회원 자격은 유지되며 백오피스 세션은 종료됩니다.' : '부여합니다. 사이트 설정과 역할 관리 권한은 포함되지 않습니다.'}</ModalDescription>{actionError && <p role="alert">{actionError}</p>}<Button disabled={pending} onClick={() => void changeStaff()}>{pending ? '처리 중…' : selected?.roles.includes('ROLE_STAFF') ? '스태프 회수하기' : '스태프 부여하기'}</Button></ModalContent></Modal></section>
}
