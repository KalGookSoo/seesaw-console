import { Breadcrumb } from './Breadcrumb'

export function BreadcrumbGuide() {
  return <div className="button-guide breadcrumb-guide">
    <h4>기본 경로</h4>
    <p>상위 페이지는 링크로, 현재 페이지는 텍스트로 표시합니다.</p>
    <div className="breadcrumb-example"><Breadcrumb items={[{ label: '스타일 가이드', to: '/style-guide' }, { label: 'Molecules', to: '/style-guide/molecules' }]} current="브레드크럼" /></div>
    <h4>짧은 경로</h4>
    <p>상위 페이지가 하나인 경우에도 같은 구조를 유지합니다.</p>
    <div className="breadcrumb-example"><Breadcrumb label="짧은 경로 예시" items={[{ label: '스타일 가이드', to: '/style-guide' }]} current="디자인 토큰" /></div>
    <h4>긴 경로와 좁은 화면</h4>
    <p>공간이 부족하면 처음과 현재 위치를 남기고 중간 경로를 접습니다. ··· 버튼에서 숨겨진 경로를 선택할 수 있습니다.</p>
    <div className="breadcrumb-example breadcrumb-example--narrow"><Breadcrumb label="긴 경로 예시" items={[{ label: '스타일 가이드', to: '/style-guide' }, { label: 'Molecules 컴포넌트 모음', to: '/style-guide/molecules' }, { label: '검색 및 정렬 조건', to: '/style-guide/molecules/search-filters' }]} current="상세 설정 및 검색 결과" /></div>
  </div>
}
