import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Badge } from './Badge'
import { Button } from './Button'

type Ticket = { id: string; type: 'INQUIRY' | 'REPORT' | 'BUSINESS'; title: string; authorName: string; createdDate: string | null }
/** 조회 요청. 스타일 가이드에서는 서버 대신 예시 응답을 넣는다. */
type Load = (path: string) => Promise<Response>
type Loaded<T> = { data: T | null; failed: boolean; retry: () => void }

/** 항목마다 따로 불러와 하나가 실패해도 나머지는 보인다. */
function useOverviewData<T>(path: string, load: Load): Loaded<T> {
  const { setUser } = useSession()
  const navigate = useNavigate()
  const [data, setData] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    async function run() {
      setFailed(false)
      try {
        const response = await load(path)
        if (!active) return
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setFailed(true); return }
        const body = await response.json() as T
        if (active) setData(body)
      } catch { if (active) setFailed(true) }
    }
    void run()
    return () => { active = false }
  }, [path, load, attempt, navigate, setUser])
  return { data, failed, retry: () => setAttempt((value) => value + 1) }
}

function CountCard({ label, unit, to, count, failed, retry }: { label: string; unit: string; to: string; count?: number; failed: boolean; retry: () => void }) {
  return <div className="ws-count"><Link to={to}>{label}</Link>{failed ? <Button size="small" variant="secondary" aria-label={`${label} 다시 불러오기`} onClick={retry}>다시 시도</Button> : <strong>{count === undefined ? <span role="status" aria-label={`${label} 불러오는 중`}>…</span> : `${count.toLocaleString('ko-KR')}${unit}`}</strong>}</div>
}

function RecentTickets({ title, path, to, load, showType = false }: { title: string; path: string; to: string; load: Load; showType?: boolean }) {
  const { data, failed, retry } = useOverviewData<{ content: Ticket[] }>(`${path}?page=0&size=5`, load)
  return <section className="ws-recent" aria-label={title}>
    <div className="ws-recent-head"><h4>{title}</h4><Link to={to}>전체 보기</Link></div>
    {failed ? <p role="alert">불러오지 못했습니다. <Button size="small" variant="secondary" onClick={retry}>다시 시도</Button></p>
      : !data ? <p role="status">불러오는 중입니다.</p>
      : data.content.length === 0 ? <p>접수된 내용이 없습니다.</p>
      : <ul>{data.content.map((ticket) => <li key={ticket.id}><Link to={to} state={{ ticketId: ticket.id }}>{showType && <Badge variant={ticket.type === 'REPORT' ? 'warning' : 'primary'}>{ticket.type === 'REPORT' ? '신고' : '1:1 문의'}</Badge>}<span className="ws-recent-title">{ticket.title}</span><span className="ws-recent-meta">{ticket.authorName} · {ticket.createdDate ? new Date(ticket.createdDate).toLocaleDateString('ko-KR') : ''}</span></Link></li>)}</ul>}
  </section>
}

/** 전역 대시보드: 사이트 수, 계정 수, 최근 비즈니스 문의 */
export function GlobalOverview({ load = request }: { load?: Load }) {
  const sites = useOverviewData<unknown[]>('/sites', load)
  const accounts = useOverviewData<{ totalElements: number }>('/accounts?page=0&size=1', load)
  return <section className="ws-status" aria-labelledby="ws-status-title">
    <div><p className="ws-eyebrow">AT A GLANCE</p><h3 id="ws-status-title">운영 현황</h3></div>
    <div className="ws-counts"><CountCard label="사이트" unit="개" to="/workspace/sites" count={sites.data?.length} failed={sites.failed} retry={sites.retry} /><CountCard label="계정" unit="개" to="/workspace/accounts" count={accounts.data?.totalElements} failed={accounts.failed} retry={accounts.retry} /></div>
    <RecentTickets title="최근 비즈니스 문의" path="/business-inquiries" to="/workspace/business-inquiries" load={load} />
  </section>
}

/** 사이트 대시보드: 회원 수, 최근 문의·신고 */
export function SiteOverview({ siteId, load = request }: { siteId: string; load?: Load }) {
  const members = useOverviewData<{ totalElements: number }>(`/members?siteId=${siteId}&keyword=&page=0&size=1`, load)
  return <section className="ws-status" aria-labelledby="ws-status-title">
    <h3 id="ws-status-title">사이트 운영 현황</h3>
    <div className="ws-counts"><CountCard label="회원" unit="명" to={`/workspace/sites/${siteId}/members`} count={members.data?.totalElements} failed={members.failed} retry={members.retry} /></div>
    <RecentTickets title="최근 문의·신고" path={`/sites/${siteId}/helpdesk-tickets`} to={`/workspace/sites/${siteId}/helpdesk-tickets`} load={load} showType />
  </section>
}
