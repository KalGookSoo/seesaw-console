import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { DataTable } from '../components/DataTable'
import type { DataTableColumn } from '../components/DataTable'
import { Modal, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'
import { Pagination } from '../components/Pagination'
import { SearchField } from '../components/SearchField'

type Member = { userId: string; email: string | null; name: string | null; roles: string[] }
type Result = { members: Member[]; totalElements: number; totalPages: number; canManageStaff: boolean }
const labels: Record<string, string> = { ROLE_USER: '일반 회원', ROLE_MANAGER: '관리자', ROLE_STAFF: '스태프' }

export function SiteMembers({ siteId, siteName }: { siteId: string; siteName: string }) {
  const { setUser } = useSession()
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [target, setTarget] = useState<Member | null>(null)
  const [pending, setPending] = useState(false)
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true); setError(''); setResult(null)
      try {
        const params = new URLSearchParams({ siteId, keyword, page: String(page - 1), size: '10' })
        const response = await request(`/members?${params}`)
        if (!active) return
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(response.status === 403 ? '이 사이트의 회원을 조회할 권한이 없습니다.' : response.status === 400 ? '검색 조건을 확인해 주세요.' : '서버에서 회원 목록을 불러오지 못했습니다.'); return }
        const data = await response.json() as Result
        if (!active) return
        if (data.totalPages > 0 && page > data.totalPages) { setPage(data.totalPages); return }
        setResult(data)
      } catch (cause) { if (active) setError(cause instanceof Error && cause.name === 'TimeoutError' ? '요청 시간이 초과되었습니다.' : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
      finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false }
  }, [siteId, keyword, page, attempt, navigate, setUser])
  async function changeRole() {
    if (!target || pending) return
    setPending(true); setActionError('')
    const remove = target.roles.includes('ROLE_STAFF')
    try {
      const response = await request(`/sites/${encodeURIComponent(siteId)}/members/${encodeURIComponent(target.userId)}/staff`, { method: remove ? 'DELETE' : 'PUT' })
      if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!response.ok) { setActionError(response.status === 403 ? '이 사이트의 역할을 변경할 권한이 없습니다.' : response.status === 404 ? '사이트 또는 회원을 찾을 수 없습니다.' : response.status === 409 ? '사이트 회원 상태를 확인해 주세요.' : '처리 결과를 확인하지 못했습니다. 목록을 다시 확인해 주세요.'); return }
      setTarget(null); setSuccess(remove ? '스태프 역할을 회수했습니다.' : '스태프 역할을 부여했습니다.'); setAttempt((value) => value + 1)
    } catch { setActionError('처리 결과를 확인하지 못했습니다. 연결 상태와 회원 목록을 확인해 주세요.') }
    finally { setPending(false) }
  }
  const columns: DataTableColumn<Member>[] = [
    { key: 'name', label: '이름', render: (row) => row.name || '이름 미등록' },
    { key: 'email', label: '이메일', render: (row) => row.email || '이메일 미등록' },
    { key: 'roles', label: '사이트 역할', render: (row) => <div className="site-member-roles">{row.roles.map((role) => <Badge key={role} variant={role === 'ROLE_USER' ? 'neutral' : 'primary'}>{labels[role] ?? role}</Badge>)}</div> },
    ...(result?.canManageStaff ? [{ key: 'actions', label: '역할 관리', align: 'end' as const, render: (row: Member) => <Button size="small" variant="secondary" onClick={() => { setActionError(''); setSuccess(''); setTarget(row) }} aria-label={`${row.name || row.email || '회원'} ${row.roles.includes('ROLE_STAFF') ? '스태프 회수' : '스태프 부여'}`}>{row.roles.includes('ROLE_STAFF') ? '스태프 회수' : '스태프 부여'}</Button> }] : []),
  ]
  return <div className="site-members"><div className="ws-page-heading"><div><p className="ws-eyebrow">SITE MEMBERS</p><h2>회원 관리</h2><p>{siteName}에 가입한 회원과 사이트별 역할을 확인합니다.</p></div></div><section className="data-table-demo" aria-label="사이트 회원 목록"><div className="data-table-toolbar"><div><span className="data-table-eyebrow">MEMBERS</span><h3>가입 회원</h3><p>이름 또는 이메일로 회원을 검색하세요.</p></div><SearchField label="회원 검색" placeholder="이름 또는 이메일" onSearch={(value) => { setKeyword(value); setPage(1) }} /></div><div className="data-table-summary"><span>{loading ? '조회 중' : error ? '조회 실패' : `전체 ${result?.totalElements ?? 0}명`}</span><span className="data-table-scroll-hint">옆으로 스크롤하여 더 보기 ↔</span></div>{success && <Alert className="operation-result" variant="success" title={success} role="status" onDismiss={() => setSuccess('')} />}<DataTable caption="사이트 회원 목록" columns={columns} rows={result?.members ?? []} getRowKey={(row) => row.userId} loading={loading} error={error} onRetry={() => setAttempt((value) => value + 1)} emptyTitle={keyword ? '검색 결과가 없습니다.' : '가입한 회원이 없습니다.'} /><div className="data-table-footer"><span>페이지당 10명</span><Pagination page={page} totalPages={result?.totalPages ?? 0} onPageChange={setPage} label="회원 목록 페이지 탐색" /></div></section><Modal open={!!target} onOpenChange={(open) => { if (!open && !pending) setTarget(null) }}><ModalContent size="small" onInteractOutside={(event) => { if (pending) event.preventDefault() }} onEscapeKeyDown={(event) => { if (pending) event.preventDefault() }}><ModalTitle>스태프 역할 {target?.roles.includes('ROLE_STAFF') ? '회수' : '부여'}</ModalTitle><ModalDescription>{target?.name || target?.email || '선택한 회원'}에게 {siteName}의 스태프 역할을 {target?.roles.includes('ROLE_STAFF') ? '회수합니다. 일반 회원 자격은 유지되며 백오피스 세션은 종료됩니다.' : '부여합니다. 사이트 설정이나 역할 관리 권한은 포함되지 않습니다.'}</ModalDescription>{actionError && <p role="alert">{actionError}</p>}<Button disabled={pending} onClick={() => void changeRole()}>{pending ? '처리 중…' : target?.roles.includes('ROLE_STAFF') ? '스태프 회수하기' : '스태프 부여하기'}</Button></ModalContent></Modal></div>
}
