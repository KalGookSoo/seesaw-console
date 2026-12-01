import { useId, useState } from 'react'

type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  label?: string
}

export function Pagination({ page, totalPages, onPageChange, label = '페이지 탐색' }: PaginationProps) {
  const [draft, setDraft] = useState(String(page))
  const [invalid, setInvalid] = useState(false)
  const [previousPage, setPreviousPage] = useState(page)
  const messageId = useId()
  const validTotal = Number.isSafeInteger(totalPages) && totalPages > 0 ? totalPages : 0
  const current = validTotal ? Math.min(Math.max(Number.isSafeInteger(page) ? page : 1, 1), validTotal) : 0

  if (previousPage !== current) {
    setPreviousPage(current)
    setDraft(String(current))
    setInvalid(false)
  }

  function jump() {
    const value = Number(draft)
    if (!/^\d+$/.test(draft) || !Number.isSafeInteger(value) || value < 1 || value > validTotal) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    setDraft(String(value))
    if (value !== current) onPageChange(value)
  }

  return <nav className="pagination" aria-label={label}>
    {validTotal === 0 ? <span className="pagination-empty">표시할 페이지가 없습니다.</span> : <div className="pagination-controls">
      <button type="button" className="pagination-button pagination-arrow" aria-label="이전 페이지" disabled={current === 1} onClick={() => onPageChange(current - 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button>
      <span className="pagination-count">
        <input className="pagination-input" type="text" inputMode="numeric" aria-label="이동할 페이지" aria-invalid={invalid || undefined} aria-describedby={invalid ? messageId : undefined} value={draft} style={{ width: `${Math.max(String(validTotal).length, 2)}ch` }} onChange={(event) => { setDraft(event.target.value); setInvalid(false) }} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); jump() } else if (event.key === 'Escape') { setDraft(String(current)); setInvalid(false); event.currentTarget.blur() } }} onBlur={() => { setDraft(String(current)); setInvalid(false) }} />
        <span aria-hidden="true"> / </span><span aria-label={`전체 ${validTotal}페이지`}>{validTotal}</span>
        {invalid && <span id={messageId} className="sr-only" role="alert">1부터 {validTotal} 사이의 페이지 번호를 입력하세요.</span>}
      </span>
      <button type="button" className="pagination-button pagination-arrow" aria-label="다음 페이지" disabled={current === validTotal} onClick={() => onPageChange(current + 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></button>
    </div>}
  </nav>
}
