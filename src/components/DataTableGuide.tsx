import { useMemo, useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { DataTable } from './DataTable'
import type { DataTableColumn, DataTableSort } from './DataTable'
import { Pagination } from './Pagination'
import { SearchField } from './SearchField'

type ExampleAccount = { id: string; name: string; email: string; state: 'active' | 'locked'; joined: string }
const examples: ExampleAccount[] = [
  { id: 'haru', name: '한하루', email: 'haru@example.com', state: 'active', joined: '2026-11-30' },
  { id: 'min', name: '김민서', email: 'min@example.com', state: 'active', joined: '2026-11-21' },
  { id: 'sora', name: '이소라', email: 'sora@example.com', state: 'locked', joined: '2026-10-14' },
  { id: 'dana', name: '박다나', email: 'dana@example.com', state: 'active', joined: '2026-09-08' },
  { id: 'yoon', name: '윤서준', email: 'yoon@example.com', state: 'active', joined: '2026-08-15' },
  { id: 'jiwoo', name: '정지우', email: 'jiwoo@example.com', state: 'active', joined: '2026-07-02' },
]
const pageSize = 4
export function DataTableGuide() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<DataTableSort>({ key: 'joined', direction: 'descending' })
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState('')
  const filtered = useMemo(() => examples.filter((row) => [row.id, row.name, row.email].some((value) => value.toLocaleLowerCase().includes(query.toLocaleLowerCase()))).sort((a, b) => {
    const key = sort.key as 'id' | 'name' | 'joined'
    return a[key].localeCompare(b[key], 'ko') * (sort.direction === 'ascending' ? 1 : -1)
  }), [query, sort])
  const columns: DataTableColumn<ExampleAccount>[] = [
    { key: 'id', label: '아이디', sortable: true, render: (row) => <strong className="data-table-primary">{row.id}</strong> },
    { key: 'name', label: '이름', sortable: true, render: (row) => row.name },
    { key: 'email', label: '이메일', render: (row) => <span className="data-table-muted">{row.email}</span> },
    { key: 'state', label: '상태', render: (row) => <Badge variant={row.state === 'active' ? 'success' : 'warning'} dot>{row.state === 'active' ? '사용 중' : '잠김'}</Badge> },
    { key: 'joined', label: '가입일', sortable: true, render: (row) => <time dateTime={row.joined}>{row.joined}</time> },
    { key: 'actions', label: '관리', align: 'end', render: (row) => <Button size="small" variant="secondary" onClick={() => setMessage(`${row.id} 계정을 선택했습니다. 실제 관리 기능은 연결되지 않은 예시입니다.`)} aria-label={`${row.id} 상세 보기`}>상세 보기</Button> },
  ]
  return <div className="data-table-guide"><div className="data-table-guide-intro"><h4>계정 목록 예시</h4><p>검색, 정렬과 페이지 이동을 조합한 예시입니다. 모든 데이터는 화면 설명을 위한 가상 데이터입니다.</p></div><section className="data-table-demo" aria-label="계정 목록 예시"><div className="data-table-toolbar"><div><span className="data-table-eyebrow">ACCOUNTS</span><h5>계정 목록</h5><p>등록된 계정을 확인하고 관리합니다.</p></div><SearchField label="계정 검색" placeholder="아이디, 이름 또는 이메일" onSearch={(value) => { setQuery(value); setPage(1) }} /></div><div className="data-table-summary"><span>전체 <strong>{filtered.length}</strong>개</span><span className="data-table-scroll-hint">옆으로 스크롤하여 더 보기 ↔</span></div><DataTable caption="계정 목록" columns={columns} rows={filtered.slice((page - 1) * pageSize, page * pageSize)} getRowKey={(row) => row.id} sort={sort} onSortChange={(next) => { setSort(next); setPage(1) }} emptyTitle="검색 결과가 없습니다." emptyDescription="다른 검색어로 다시 찾아보세요." /><div className="data-table-footer"><span>페이지당 {pageSize}개</span><Pagination page={page} totalPages={Math.ceil(filtered.length / pageSize)} onPageChange={setPage} label="계정 목록 페이지 탐색" /></div>{message && <p className="data-table-message" role="status">{message}</p>}</section><div className="data-table-guide-states"><section><h4>데이터가 없는 경우</h4><DataTable<ExampleAccount> caption="빈 계정 목록" columns={columns} rows={[]} getRowKey={(row) => row.id} emptyDescription="조건을 변경하거나 새로운 항목을 추가해 보세요." /></section><section><h4>불러오는 경우</h4><DataTable<ExampleAccount> caption="불러오는 계정 목록" columns={columns} rows={[]} getRowKey={(row) => row.id} loading /></section><section><h4>요청이 실패한 경우</h4><DataTable<ExampleAccount> caption="계정 목록 오류" columns={columns} rows={[]} getRowKey={(row) => row.id} error="연결 상태를 확인하고 다시 시도해 주세요." onRetry={() => setMessage('다시 시도 예시입니다.')} /></section></div></div>
}
