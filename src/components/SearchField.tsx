import { useId, useRef, useState } from 'react'
import { Button } from './Button'
import { Input } from './Input'

type SearchFieldProps = {
  label: string
  placeholder?: string
  defaultValue?: string
  disabled?: boolean
  onSearch: (query: string) => void
}

export function SearchField({ label, placeholder = '검색어를 입력하세요', defaultValue = '', disabled = false, onSearch }: SearchFieldProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(defaultValue)

  return <form className="search-field" role="search" aria-label={label} onSubmit={(event) => {
    event.preventDefault()
    onSearch(query.trim())
  }}>
    <label className="form-field-label" htmlFor={id}>{label}</label>
    <div className="search-field-controls"><div className="search-field-input-wrap">
      <svg className="search-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5" /></svg>
      <Input ref={inputRef} id={id} type="search" value={query} disabled={disabled} placeholder={placeholder} onChange={(event) => setQuery(event.target.value)} />
      {query && !disabled && <button className="search-field-clear" type="button" aria-label="검색어 지우기" onClick={() => { setQuery(''); inputRef.current?.focus() }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>}
    </div><Button type="submit" disabled={disabled}>검색</Button></div>
  </form>
}
