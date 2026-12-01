import * as Popover from '@radix-ui/react-popover'
import { useId, useState } from 'react'
import { Button } from './Button'
import { Input } from './Input'

type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  label?: string
}

export function Pagination({ page, totalPages, onPageChange, label = '페이지 탐색' }: PaginationProps) {
  const [draft, setDraft] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [open, setOpen] = useState(false)
  const inputId = useId()
  const messageId = useId()
  const validTotal = Number.isSafeInteger(totalPages) && totalPages > 0 ? totalPages : 0
  const current = validTotal ? Math.min(Math.max(Number.isSafeInteger(page) ? page : 1, 1), validTotal) : 0

  function jump() {
    const value = Number(draft)
    if (!/^\d+$/.test(draft) || !Number.isSafeInteger(value) || value < 1 || value > validTotal) {
      setInvalid(true)
      return
    }
    setOpen(false)
    if (value !== current) onPageChange(value)
  }

  return <nav className="pagination" aria-label={label}>
    {validTotal === 0 ? <span className="pagination-empty">표시할 페이지가 없습니다.</span> : <div className="pagination-controls">
      <button type="button" className="pagination-button pagination-arrow" aria-label="이전 페이지" disabled={current === 1} onClick={() => onPageChange(current - 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button>
      <span className="pagination-count" aria-label={`현재 ${current} / ${validTotal} 페이지`} style={{ minWidth: `${String(validTotal).length * 2 + 3}ch` }}>{current} / {validTotal}</span>
      <button type="button" className="pagination-button pagination-arrow" aria-label="다음 페이지" disabled={current === validTotal} onClick={() => onPageChange(current + 1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></button>
      <Popover.Root open={open} onOpenChange={(next) => { if (next) { setDraft(String(current)); setInvalid(false) } setOpen(next) }}>
        <Popover.Trigger asChild><button type="button" className="pagination-button pagination-arrow" aria-label="페이지 바로가기" title="페이지 바로가기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h10M4 12h7M4 18h10M16 9l4 3-4 3M20 12h-7" /></svg></button></Popover.Trigger>
        <Popover.Portal><Popover.Content className="pagination-popover" aria-label="페이지 바로가기" sideOffset={8} collisionPadding={12} align="end">
          <form onSubmit={(event) => { event.preventDefault(); jump() }}>
            <label htmlFor={inputId}>페이지 바로가기</label>
            <p>1부터 {validTotal}까지 입력하세요.</p>
            <div className="pagination-jump-fields"><Input id={inputId} type="text" inputMode="numeric" value={draft} invalid={invalid} aria-invalid={invalid || undefined} aria-describedby={invalid ? messageId : undefined} onChange={(event) => { setDraft(event.target.value); setInvalid(false) }} /><Button type="submit" size="small">이동</Button></div>
            {invalid && <p className="pagination-jump-error" id={messageId} role="alert">1부터 {validTotal} 사이의 정수를 입력하세요.</p>}
          </form>
        </Popover.Content></Popover.Portal>
      </Popover.Root>
    </div>}
  </nav>
}
