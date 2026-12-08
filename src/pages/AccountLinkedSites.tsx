import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { SearchField } from '../components/SearchField'
import { RoleManagementDialog } from '../components/RoleManagementDialog'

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
  const visible = sites.filter((site) => `${site.name} ${site.domain ?? ''}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  return <section className="account-detail-card" aria-label="연결된 사이트"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">SITES &amp; ROLES</p><h3>연결된 사이트</h3><p>사이트별 회원 및 운영 역할을 확인합니다.</p></div></div>{loading ? <p role="status">사이트를 불러오고 있습니다.</p> : error ? <div role="alert"><p>{error}</p><Button variant="secondary" size="small" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button></div> : <><div className="account-sites-search"><SearchField key={searchKey} label="연결 사이트 검색" placeholder="사이트 이름 또는 주소" onSearch={setQuery} /></div>{success && <Alert className="operation-result" variant="success" title={success} role="status" onDismiss={() => setSuccess('')} />}{visible.length ? <ul className="role-context-list">{visible.map((site) => <li key={site.id} className="role-context-row"><div className="role-context-info"><strong>{site.name}</strong>{site.domain && <small>{site.domain}</small>}<div className="role-context-badges">{site.roles.map((role) => <Badge key={role} variant={role === 'ROLE_USER' ? 'neutral' : 'primary'}>{labels[role] ?? role}</Badge>)}</div></div>{site.roles.includes('ROLE_USER') && <Button variant="secondary" size="small" onClick={() => { setSuccess(''); setSelected(site) }} aria-label={`${site.name} 역할 관리`}>역할 관리</Button>}</li>)}</ul> : <div className="account-sites-empty" role="status"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 4 4" /></svg><strong>{query ? '검색 결과가 없습니다.' : '연결된 사이트가 없습니다.'}</strong><p>{query ? '사이트 이름이나 주소를 다시 확인해 주세요.' : '이 계정에 사이트가 연결되면 여기에 표시됩니다.'}</p>{query && <Button variant="secondary" size="small" onClick={() => { setQuery(''); setSearchKey((value) => value + 1) }}>검색 초기화</Button>}</div>}</>}{selected && <RoleManagementDialog siteId={selected.id} siteName={selected.name} userId={accountId} userName={username} roles={selected.roles} canManageManager onClose={() => setSelected(null)} onChanged={(message) => { setSelected(null); setSuccess(message); setAttempt((value) => value + 1) }} />}</section>
}
