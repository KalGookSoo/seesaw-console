import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Alert } from '../components/Alert'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { DataTable } from '../components/DataTable'
import type { DataTableColumn } from '../components/DataTable'
import { Spinner } from '../components/Display'
import { Pagination } from '../components/Pagination'
import '../staticContent/ss-blocks.css'

type TicketType = 'INQUIRY' | 'REPORT' | 'BUSINESS'
type Ticket = { id: string; type: TicketType; title: string; authorName: string; createdDate: string | null }
type TicketFile = { id: string; name: string; size: number }
type Detail = Ticket & { content: string; replyEmail: string; files: TicketFile[] }
type Result = { content: Ticket[]; page: { totalElements: number; totalPages: number } }
type Filter = 'ALL' | 'INQUIRY' | 'REPORT'

const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
const labels: Record<TicketType, string> = { INQUIRY: '1:1 문의', REPORT: '신고', BUSINESS: '비즈니스' }
const filters: Record<Filter, string> = { ALL: '전체', INQUIRY: '1:1 문의', REPORT: '신고' }

const formatDate = (value: string | null) => value ? new Date(value).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }) : ''
const formatSize = (size: number) => size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))}KB` : `${(size / 1024 / 1024).toFixed(1)}MB`

function message(status: number) {
  if (status === 403) return '문의를 조회할 권한이 없습니다.'
  if (status === 404) return '문의를 찾을 수 없습니다.'
  return '서버에서 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

/** 본문의 첨부파일 주소를 권한을 확인하는 백오피스 주소로 바꾼다. 쿠키와 Origin을 보내도록 CORS로 불러온다. */
function toBackofficeHtml(html: string, attachmentBase: string) {
  return html.replace(/src="\/api\/attachments\/([0-9a-f-]+)"/gi, `crossorigin="use-credentials" src="${attachmentBase}/$1"`)
}

type HelpdeskTicketsProps = { path: string; eyebrow: string; title: string; description: string; filterable?: boolean }

/** 문의·신고·비즈니스 문의 접수 내역. 답변은 화면 밖에서 이메일로 한다. */
export function HelpdeskTickets({ path, eyebrow, title, description, filterable = false }: HelpdeskTicketsProps) {
  // 대시보드의 최근 목록에서 들어오면 그 문의를 바로 연다
  const location = useLocation()
  const [openId, setOpenId] = useState<string | null>((location.state as { ticketId?: string } | null)?.ticketId ?? null)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const { setUser } = useSession()
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true); setError('')
      try {
        const params = new URLSearchParams({ page: String(page - 1), size: '20' })
        if (filter !== 'ALL') params.set('type', filter)
        const response = await request(`${path}?${params}`)
        if (!active) return
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(message(response.status)); return }
        const data = await response.json() as Result
        if (active) setResult(data)
      } catch { if (active) setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
      finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false }
  }, [path, filter, page, attempt, navigate, setUser])

  const columns: DataTableColumn<Ticket>[] = [
    ...(filterable ? [{ key: 'type', label: '유형', render: (row: Ticket) => <Badge variant={row.type === 'REPORT' ? 'warning' : 'primary'}>{labels[row.type]}</Badge> }] : []),
    { key: 'title', label: '제목', render: (row) => <button type="button" className="helpdesk-title" onClick={() => setOpenId(row.id)}>{row.title}</button> },
    { key: 'authorName', label: '작성자', render: (row) => row.authorName },
    { key: 'createdDate', label: '접수일', render: (row) => formatDate(row.createdDate) },
  ]

  return <div className="helpdesk">
    <div className="ws-page-heading"><div><p className="ws-eyebrow">{eyebrow}</p><h2>{title}</h2><p>{description}</p></div></div>
    {openId ? <TicketDetail path={path} ticketId={openId} onBack={() => setOpenId(null)} /> : <>
      {filterable && <div className="block-segmented" role="radiogroup" aria-label="유형">
        {(Object.keys(filters) as Filter[]).map((value) => <button key={value} type="button" role="radio" aria-checked={filter === value} className={filter === value ? 'is-active' : ''} onClick={() => { setFilter(value); setPage(1) }}>{filters[value]}</button>)}
      </div>}
      <p className="qna-item-meta">{loading ? '조회 중' : error ? '조회 실패' : `전체 ${result?.page.totalElements ?? 0}건`}</p>
      <DataTable caption={`${title} 목록`} columns={columns} rows={result?.content ?? []} getRowKey={(row) => row.id} loading={loading} error={error} onRetry={() => setAttempt((value) => value + 1)} emptyTitle="접수된 문의가 없습니다." />
      {!loading && !error && (result?.page.totalPages ?? 0) > 1 && <Pagination page={page} totalPages={result!.page.totalPages} onPageChange={setPage} />}
    </>}
  </div>
}

function TicketDetail({ path, ticketId, onBack }: { path: string; ticketId: string; onBack: () => void }) {
  const [detail, setDetail] = useState<Detail | null>(null)
  const [error, setError] = useState('')
  const [fileError, setFileError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const { setUser } = useSession()
  const navigate = useNavigate()
  const attachmentBase = `${base}/api/backoffice${path}/${ticketId}/attachments`

  useEffect(() => {
    let active = true
    async function load() {
      setError('')
      try {
        const response = await request(`${path}/${ticketId}`)
        if (!active) return
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(message(response.status)); return }
        const data = await response.json() as { ticket: Detail }
        if (active) setDetail(data.ticket)
      } catch { if (active) setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    }
    void load()
    return () => { active = false }
  }, [path, ticketId, attempt, navigate, setUser])

  async function download(file: TicketFile) {
    setFileError('')
    try {
      const response = await fetch(`${attachmentBase}/${file.id}`, { credentials: 'include' })
      if (!response.ok) throw new Error(message(response.status))
      const url = URL.createObjectURL(await response.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = file.name
      link.click()
      URL.revokeObjectURL(url)
    } catch { setFileError(`${file.name} 파일을 내려받지 못했습니다. 잠시 후 다시 시도해 주세요.`) }
  }

  return <div className="qna">
    <div><Button size="small" variant="secondary" onClick={onBack}>← 목록</Button></div>
    {error && <Alert variant="danger" title="문의를 불러오지 못했습니다" action={<Button variant="secondary" size="small" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button>}>{error}</Alert>}
    {!error && !detail && <div className="site-categories-loading" role="status"><Spinner label="문의 불러오는 중" /><span>문의를 불러오는 중입니다.</span></div>}
    {detail && <article className="qna-question">
      <div className="qna-item-head"><Badge variant={detail.type === 'REPORT' ? 'warning' : 'primary'}>{labels[detail.type]}</Badge><span className="qna-item-meta">{detail.authorName} · {formatDate(detail.createdDate)}</span></div>
      <h3>{detail.title}</h3>
      <p className="qna-item-meta">회신 이메일 <a href={`mailto:${detail.replyEmail}`}>{detail.replyEmail}</a></p>
      <div className="ss-content helpdesk-content" dangerouslySetInnerHTML={{ __html: toBackofficeHtml(detail.content, attachmentBase) }} />
      {detail.files.length > 0 && <section className="helpdesk-files" aria-label="첨부파일"><h4>첨부파일 {detail.files.length}개</h4><ul>{detail.files.map((file) => <li key={file.id}><button type="button" onClick={() => void download(file)}>{file.name}</button><span className="qna-item-meta">{formatSize(file.size)}</span></li>)}</ul></section>}
      {fileError && <Alert variant="danger" title="첨부파일을 내려받지 못했습니다">{fileError}</Alert>}
    </article>}
  </div>
}
