type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  label?: string
}

export function Pagination({ page, totalPages, onPageChange, label = '페이지 탐색' }: PaginationProps) {
  const validTotal = Number.isSafeInteger(totalPages) && totalPages > 0 ? totalPages : 0
  const current = validTotal ? Math.min(Math.max(Number.isSafeInteger(page) ? page : 1, 1), validTotal) : 0

  return <nav className="pagination" aria-label={label}>
    {validTotal === 0 ? <span className="pagination-empty">표시할 페이지가 없습니다.</span> : <div className="pagination-controls">
      <button type="button" className="pagination-button pagination-arrow" aria-label="이전 페이지" disabled={current === 1} onClick={() => onPageChange(current - 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button>
      <span className="pagination-count" aria-live="polite" aria-atomic="true" style={{ minWidth: `${String(validTotal).length * 2 + 3}ch` }}><span className="sr-only">현재 페이지 </span>{current} / {validTotal}<span className="sr-only"> 페이지</span></span>
      <button type="button" className="pagination-button pagination-arrow" aria-label="다음 페이지" disabled={current === validTotal} onClick={() => onPageChange(current + 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></button>
    </div>}
  </nav>
}
