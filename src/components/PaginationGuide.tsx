import { useState } from 'react'
import { Pagination } from './Pagination'

export function PaginationGuide() {
  const [page, setPage] = useState(1)
  const [longPage, setLongPage] = useState(99)
  return <div className="button-guide pagination-guide">
    <h4>기본 페이지 탐색</h4><p>이전·다음 버튼으로 이동하거나 페이지 번호를 입력하고 Enter 키를 눌러 바로 이동합니다.</p>
    <div className="pagination-example"><Pagination page={page} totalPages={8} onPageChange={setPage} label="기본 예시 페이지 탐색" /></div>
    <h4>많은 페이지와 좁은 화면</h4><p>페이지 수가 많아도 버튼 위치를 유지하며 동일하게 사용할 수 있습니다.</p>
    <div className="pagination-example pagination-example--narrow"><Pagination page={longPage} totalPages={1000} onPageChange={setLongPage} label="많은 페이지 예시 탐색" /></div>
    <h4>페이지가 없는 경우</h4><div className="pagination-example"><Pagination page={1} totalPages={0} onPageChange={() => {}} label="빈 결과 페이지 탐색" /></div>
  </div>
}
