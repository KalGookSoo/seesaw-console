import { useState } from 'react'
import { SearchField } from './SearchField'

export function SearchFieldGuide() {
  const [result, setResult] = useState<string | null>(null)
  return <div className="button-guide search-field-guide"><h4>검색 필드</h4><p>검색어를 입력하고 Enter 키 또는 검색 버튼으로 실행합니다.</p>
    <div className="search-field-examples"><SearchField label="사이트 검색" placeholder="사이트 이름을 검색하세요" onSearch={setResult} />
      <p role="status" className="search-guide-result">{result === null ? '검색 결과가 여기에 표시됩니다.' : result ? `“${result}” 검색 요청` : '검색어가 비어 있습니다.'}</p>
      <SearchField label="비활성 검색" placeholder="검색할 수 없습니다" disabled onSearch={() => {}} />
    </div><p>지우기 버튼은 입력값만 비우며 검색을 자동 실행하지 않습니다.</p>
  </div>
}
