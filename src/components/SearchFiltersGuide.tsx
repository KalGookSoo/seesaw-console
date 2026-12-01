import { useState } from 'react'
import { Button } from './Button'
import { FilterField } from './FilterField'
import { SearchField } from './SearchField'

const searchOptions = [{ value: 'all', label: '전체' }, { value: 'title', label: '제목' }, { value: 'author', label: '작성자' }]
const sortOptions = [{ value: 'recent', label: '최신순' }, { value: 'oldest', label: '오래된순' }, { value: 'name', label: '이름순' }]

export function SearchFiltersGuide() {
  const [field, setField] = useState('all')
  const [sort, setSort] = useState('recent')
  const [resetKey, setResetKey] = useState(0)
  const [result, setResult] = useState('검색 조건을 선택한 뒤 검색해 보세요.')
  return <div className="button-guide filter-guide"><h4>검색과 정렬 조건</h4><p>검색 대상과 정렬 기준을 선택한 뒤 검색을 실행합니다.</p>
    <div className="filter-guide-controls"><FilterField label="검색 대상" value={field} onValueChange={setField} options={searchOptions} /><FilterField label="정렬 기준" value={sort} onValueChange={setSort} options={sortOptions} /></div>
    <SearchField key={resetKey} label="검색어" placeholder="검색어를 입력하세요" onSearch={(query) => setResult(`검색 대상: ${searchOptions.find((option) => option.value === field)?.label} · 정렬: ${sortOptions.find((option) => option.value === sort)?.label} · 검색어: ${query || '전체'}`)} />
    <div className="filter-guide-footer"><Button variant="secondary" onClick={() => { setField('all'); setSort('recent'); setResetKey((key) => key + 1); setResult('검색 조건이 초기화되었습니다.') }}>조건 초기화</Button></div>
    <p role="status" className="filter-guide-result">{result}</p>
    <p>검색어와 조건은 검색 버튼 또는 Enter 키를 누를 때 함께 적용됩니다. 초기화는 예시의 입력값을 되돌립니다.</p>
  </div>
}
