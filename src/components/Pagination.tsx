import { useEffect, useRef, useState } from 'react'

type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  label?: string
}

function pageItems(page: number, totalPages: number, siblings: number): (number | 'ellipsis')[] {
  const pages = new Set([1, totalPages])
  for (let offset = -siblings; offset <= siblings; offset++) {
    const value = page + offset
    if (value > 1 && value < totalPages) pages.add(value)
  }
  const sorted = [...pages].sort((a, b) => a - b)
  const result: (number | 'ellipsis')[] = []
  for (const value of sorted) {
    const previous = result[result.length - 1]
    if (typeof previous === 'number') {
      if (value - previous === 2) result.push(previous + 1)
      else if (value - previous > 2) result.push('ellipsis')
    }
    result.push(value)
  }
  return result
}

export function Pagination({ page, totalPages, onPageChange, label = '페이지 탐색' }: PaginationProps) {
  const containerRef = useRef<HTMLElement>(null)
  const [compact, setCompact] = useState(true)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const update = () => setCompact(container.clientWidth < 480)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  const validTotal = Number.isSafeInteger(totalPages) && totalPages > 0 ? totalPages : 0
  const current = validTotal ? Math.min(Math.max(Number.isSafeInteger(page) ? page : 1, 1), validTotal) : 0
  const pages = validTotal ? pageItems(current, validTotal, compact ? 0 : 1) : []

  return <nav ref={containerRef} className="pagination" aria-label={label}>
    {validTotal === 0 ? <span className="pagination-empty">표시할 페이지가 없습니다.</span> : <div className="pagination-controls">
      <button type="button" className="pagination-button pagination-arrow" aria-label="이전 페이지" disabled={current === 1} onClick={() => onPageChange(current - 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button>
      <ol className="pagination-list">{pages.map((item, index) => item === 'ellipsis' ? <li key={`ellipsis-${index}`} className="pagination-ellipsis" aria-hidden="true">···</li> : <li key={item}><button type="button" className="pagination-button" aria-label={`${item}페이지`} aria-current={item === current ? 'page' : undefined} onClick={() => { if (item !== current) onPageChange(item) }}>{item}</button></li>)}</ol>
      <button type="button" className="pagination-button pagination-arrow" aria-label="다음 페이지" disabled={current === validTotal} onClick={() => onPageChange(current + 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></button>
    </div>}
  </nav>
}
