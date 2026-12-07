import { CloseButton } from './CloseButton'
import * as Popover from '@radix-ui/react-popover'
import { useId, useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { FilterField } from './FilterField'
import { Input } from './Input'
import { defaultSearchFilters } from './searchFilterTypes'
import type { SearchFilterValues } from './searchFilterTypes'

const defaultSearchOptions = [{ value: 'all', label: '전체' }, { value: 'title', label: '제목' }, { value: 'author', label: '작성자' }]
const defaultSortOptions = [{ value: 'recent', label: '최신순' }, { value: 'oldest', label: '오래된순' }, { value: 'name', label: '이름순' }]

type Option = { value: string; label: string }
type Props = { value: SearchFilterValues; onChange: (value: SearchFilterValues) => void; searchOptions?: Option[]; sortOptions?: Option[]; dateLabel?: string }
export function SearchFilters({ value, onChange, searchOptions = defaultSearchOptions, sortOptions = defaultSortOptions, dateLabel = '기간' }: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  const invalidRange = Boolean(draft.from && draft.to && draft.from > draft.to)
  const chips = [
    ...(value.field !== 'all' ? [{ key: 'field' as const, text: `검색 대상: ${searchOptions.find((x) => x.value === value.field)?.label ?? value.field}` }] : []),
    ...(value.keyword ? [{ key: 'keyword' as const, text: `검색어: ${value.keyword}` }] : []),
    ...(value.from ? [{ key: 'from' as const, text: `시작일: ${value.from}` }] : []),
    ...(value.to ? [{ key: 'to' as const, text: `종료일: ${value.to}` }] : []),
    ...(value.sort !== 'recent' ? [{ key: 'sort' as const, text: `정렬: ${sortOptions.find((x) => x.value === value.sort)?.label ?? value.sort}` }] : []),
  ]
  return <div className="search-filters">
    <Popover.Root open={open} onOpenChange={(next) => { if (next) setDraft(value); setOpen(next) }}>
      <Popover.Trigger asChild><Button variant="secondary"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16l-6 7v6l-4 2v-8z" /></svg>필터 {chips.length > 0 && <span className="filter-count" aria-label={`적용된 필터 ${chips.length}개`}>{chips.length}</span>}</Button></Popover.Trigger>
      <Popover.Portal><Popover.Content className="search-filter-popover" side="bottom" align="start" sideOffset={8} collisionPadding={12} aria-label="검색 필터">
        <div className="search-filter-heading"><div><strong>검색 필터</strong><p>조건을 선택하고 적용해 주세요.</p></div><Popover.Close asChild><CloseButton size="small" label="필터 닫기" /></Popover.Close></div>
        <form onSubmit={(event) => { event.preventDefault(); if (!invalidRange) { onChange({ ...draft, keyword: draft.keyword.trim() }); setOpen(false) } }}>
          <div className="search-filter-fields"><FilterField label="검색 대상" value={draft.field} onValueChange={(field) => setDraft({ ...draft, field })} options={searchOptions} />
            <div><label className="form-field-label" htmlFor={`${id}-keyword`}>키워드</label><Input id={`${id}-keyword`} type="search" placeholder="검색어를 입력하세요" value={draft.keyword} onChange={(event) => setDraft({ ...draft, keyword: event.target.value })} /></div>
            <fieldset className="filter-date-group"><legend className="form-field-label">{dateLabel}</legend><div className="filter-date-fields"><div><label htmlFor={`${id}-from`}>시작일</label><Input id={`${id}-from`} type="date" value={draft.from} max={draft.to || undefined} onChange={(event) => setDraft({ ...draft, from: event.target.value })} /></div><div><label htmlFor={`${id}-to`}>종료일</label><Input id={`${id}-to`} type="date" value={draft.to} min={draft.from || undefined} invalid={invalidRange} aria-describedby={invalidRange ? `${id}-error` : undefined} onChange={(event) => setDraft({ ...draft, to: event.target.value })} /></div></div>{invalidRange && <p id={`${id}-error`} className="filter-date-error">종료일은 시작일 이후여야 합니다.</p>}</fieldset>
            <FilterField label="정렬 기준" value={draft.sort} onValueChange={(sort) => setDraft({ ...draft, sort })} options={sortOptions} />
          </div><div className="search-filter-actions"><Button variant="secondary" onClick={() => setDraft(defaultSearchFilters)}>초기화</Button><Button type="submit" disabled={invalidRange}>적용하기</Button></div>
        </form>
      </Popover.Content></Popover.Portal>
    </Popover.Root>
    <div className="search-filter-chips" aria-label="적용된 검색 조건">{chips.length === 0 ? <span className="search-filter-empty">적용된 필터가 없습니다.</span> : chips.map((chip) => <Badge key={chip.key} variant="primary">{chip.text}<button type="button" className="filter-chip-remove" aria-label={`${chip.text} 필터 제거`} onClick={() => onChange({ ...value, [chip.key]: defaultSearchFilters[chip.key] })}>×</button></Badge>)}</div>
  </div>
}
