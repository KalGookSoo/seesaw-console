import { useState } from 'react'
import { Pagination } from './Pagination'

export function PaginationGuide() {
  const [page, setPage] = useState(1)
  const [longPage, setLongPage] = useState(50)
  const [compactPage, setCompactPage] = useState(50)
  return <div className="button-guide pagination-guide">
    <h4>기본 페이지 탐색</h4><p>페이지 번호 또는 이전·다음 버튼으로 이동합니다.</p>
    <div className="pagination-example"><Pagination page={page} totalPages={8} onPageChange={setPage} label="기본 예시 페이지 탐색" /><p role="status">{page} / 8 페이지</p></div>
    <h4>많은 페이지</h4><p>처음과 마지막 페이지, 현재 페이지 주변을 보여주고 나머지는 생략합니다.</p>
    <div className="pagination-example"><Pagination page={longPage} totalPages={100} onPageChange={setLongPage} label="많은 페이지 예시 탐색" /><p role="status">{longPage} / 100 페이지</p></div>
    <h4>좁은 화면</h4><p>사용 가능한 너비가 줄어들면 현재 페이지 주변의 번호를 줄입니다. 처음과 마지막, 이전·다음은 유지됩니다.</p>
    <div className="pagination-example pagination-example--narrow"><Pagination page={compactPage} totalPages={100} onPageChange={setCompactPage} label="좁은 화면 예시 페이지 탐색" /><p role="status">{compactPage} / 100 페이지</p></div>
    <h4>페이지가 없는 경우</h4><div className="pagination-example"><Pagination page={1} totalPages={0} onPageChange={() => {}} label="빈 결과 페이지 탐색" /></div>
  </div>
}
