import { useState } from 'react'
import { SearchFilters } from './SearchFilters'
import { defaultSearchFilters } from './searchFilterTypes'
import type { SearchFilterValues } from './searchFilterTypes'

export function SearchFiltersGuide() {
  const [filters, setFilters] = useState<SearchFilterValues>(defaultSearchFilters)
  return <div className="button-guide filter-guide"><h4>검색 필터</h4><p>필터 버튼을 눌러 검색 대상, 키워드, 기간과 정렬 기준을 함께 설정합니다.</p>
    <div className="filter-guide-example"><SearchFilters value={filters} onChange={setFilters} /></div>
    <p>조건을 변경한 뒤 적용하면 선택된 항목이 배지로 표시됩니다. 배지의 닫기 버튼으로 조건을 개별 제거할 수 있습니다.</p>
  </div>
}
