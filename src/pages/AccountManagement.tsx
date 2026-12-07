import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Badge } from '../components/Badge'
import { DataTable } from '../components/DataTable'
import type { DataTableColumn, DataTableSort } from '../components/DataTable'
import { Pagination } from '../components/Pagination'
import { SearchFilters } from '../components/SearchFilters'
import { defaultSearchFilters } from '../components/searchFilterTypes'

type Account = { id: string; username: string; name: string | null; email: string | null; locked: boolean; expired: boolean; passwordConfigured: boolean; credentialsExpiredDate: string | null; createdDate: string | null }
type AccountPage = { accounts: Account[]; page: number; totalPages: number; totalElements: number }
const sorts: Record<string, DataTableSort> = { recent: { key: 'createdDate', direction: 'descending' }, oldest: { key: 'createdDate', direction: 'ascending' }, name: { key: 'name', direction: 'ascending' }, nameDesc: { key: 'name', direction: 'descending' }, id: { key: 'username', direction: 'ascending' }, idDesc: { key: 'username', direction: 'descending' } }
const searchOptions = [{ value: 'all', label: '전체' }, { value: 'username', label: '아이디' }, { value: 'name', label: '이름' }, { value: 'email', label: '이메일' }]
const sortOptions = [{ value: 'recent', label: '가입일 최신순' }, { value: 'oldest', label: '가입일 오래된순' }, { value: 'name', label: '이름 오름차순' }, { value: 'nameDesc', label: '이름 내림차순' }, { value: 'id', label: '아이디 오름차순' }, { value: 'idDesc', label: '아이디 내림차순' }]
const columns: DataTableColumn<Account>[] = [
  { key: 'username', label: '아이디', sortable: true, render: (row) => <strong className="data-table-primary account-table-truncate account-table-username" title={row.username}>{row.username}</strong> },
  { key: 'name', label: '이름', sortable: true, render: (row) => row.name ? <span className="account-table-truncate account-table-name" title={row.name}>{row.name}</span> : '—' },
  { key: 'email', label: '이메일', render: (row) => <span className="data-table-muted account-table-truncate account-table-email" title={row.email || undefined}>{row.email || '—'}</span> },
  { key: 'state', label: '계정 상태', render: (row) => <Badge variant={row.locked || row.expired ? 'warning' : 'success'} dot>{row.locked ? '잠김' : row.expired ? '계정 만료' : '사용 중'}</Badge> },
  { key: 'password', label: '패스워드', render: (row) => <Badge variant={row.passwordConfigured ? 'primary' : 'neutral'}>{row.passwordConfigured ? '설정됨' : '미설정'}</Badge> },
  { key: 'credentialsExpiredDate', label: '패스워드 만료일', render: (row) => row.credentialsExpiredDate ? <time dateTime={row.credentialsExpiredDate}>{row.credentialsExpiredDate.slice(0, 10)}</time> : '—' },
  { key: 'createdDate', label: '가입일', sortable: true, render: (row) => row.createdDate ? <time dateTime={row.createdDate}>{row.createdDate.slice(0, 10)}</time> : '—' },
  { key: 'actions', label: '관리', align: 'end', render: (row) => <Link className="button button--secondary button--small" to={`/workspace/accounts/${encodeURIComponent(row.id)}`} aria-label={`${row.username} 상세 보기`}>상세 보기</Link> },
]
export function AccountManagement() {
  const { setUser } = useSession()
  const navigate = useNavigate()
  const [filters, setFilters] = useState(defaultSearchFilters)
  const [page, setPage] = useState(1)
  const [data, setData] = useState<AccountPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const sort = sorts[filters.sort] ?? sorts.recent
  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true); setError('')
      const params = new URLSearchParams({ field: filters.field, keyword: filters.keyword, page: String(page - 1), size: '10', order: filters.sort })
      if (filters.from) params.set('from', filters.from)
      if (filters.to) params.set('to', filters.to)
      try {
        const response = await request(`/accounts?${params}`)
        if (!active) return
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(response.status === 403 ? '계정 목록을 조회할 권한이 없습니다.' : response.status === 400 ? '검색 조건을 확인해 주세요.' : '서버에서 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'); setData(null); return }
        const result = await response.json() as AccountPage
        if (!active) return
        if (result.totalPages > 0 && page > result.totalPages) { setPage(result.totalPages); return }
        setData(result)
      } catch (cause) { if (active) { setData(null); setError(cause instanceof Error && cause.name === 'TimeoutError' ? '요청 시간이 초과되었습니다. 다시 시도해 주세요.' : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') } }
      finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false }
  }, [filters, page, attempt, navigate, setUser])
  return <div className="account-management"><div className="ws-breadcrumb">전역 관리 <span>/</span> 계정 관리</div><div className="ws-page-heading"><div><p className="ws-eyebrow">ACCOUNTS</p><h2>계정 관리</h2><p>등록된 계정과 패스워드 설정 상태를 확인합니다.</p></div></div><section className="data-table-demo" aria-label="계정 목록"><div className="data-table-toolbar"><div><span className="data-table-eyebrow">ALL ACCOUNTS</span><h3>계정 목록</h3><p>검색 조건을 설정해 원하는 계정을 찾아보세요.</p></div><SearchFilters value={filters} onChange={(next) => { setFilters(next); setPage(1) }} searchOptions={searchOptions} sortOptions={sortOptions} dateLabel="가입 기간" /></div><div className="data-table-summary"><span>{loading ? '조회 중' : error ? '조회 실패' : <>전체 <strong>{data?.totalElements ?? 0}</strong>개</>}</span><span className="data-table-scroll-hint">옆으로 스크롤하여 더 보기 ↔</span></div><DataTable caption="계정 목록" columns={columns} rows={data?.accounts ?? []} getRowKey={(row) => row.id} loading={loading} error={error} onRetry={() => setAttempt((value) => value + 1)} emptyTitle={filters.keyword || filters.from || filters.to ? '검색 결과가 없습니다.' : '등록된 계정이 없습니다.'} emptyDescription={filters.keyword || filters.from || filters.to ? '다른 검색 조건으로 다시 찾아보세요.' : undefined} sort={sort} onSortChange={(next) => { const order = Object.entries(sorts).find(([, value]) => value.key === next.key && value.direction === next.direction)?.[0]; if (order) { setFilters({ ...filters, sort: order }); setPage(1) } }} /><div className="data-table-footer"><span>페이지당 10개</span><Pagination page={page} totalPages={loading || error ? 0 : data?.totalPages ?? 0} onPageChange={setPage} label="계정 목록 페이지 탐색" /></div></section></div>
}
