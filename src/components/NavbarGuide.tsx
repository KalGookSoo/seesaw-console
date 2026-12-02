import { Navbar } from './Navbar'

const guideItems = [
  { label: '전체 개요', to: '/style-guide', end: true },
  { label: '디자인 토큰', to: '/style-guide/foundation' },
  { label: '컴포넌트', to: '/style-guide/organisms' }
] as const

export function NavbarGuide() {
  return <div className="button-guide navbar-guide">
    <h4>기본 내비게이션 바</h4><p>브랜드와 주요 페이지를 표시하고 현재 위치를 강조합니다.</p>
    <Navbar brand="seesaw" brandTo="/" label="기본 내비게이션 예시" items={guideItems} />
    <h4>보조 동작이 있는 내비게이션</h4><p>주요 메뉴와 별도로 자주 사용하는 이동을 배치합니다.</p>
    <Navbar brand="seesaw console" brandTo="/" label="보조 동작 내비게이션 예시" items={guideItems} action={{ label: 'Sign in', to: '/sign-in' }} />
    <h4>좁은 화면</h4><p>공간이 부족하면 메뉴 버튼으로 접습니다. 버튼을 다시 누르거나 Escape를 누르면 닫힙니다.</p>
    <div className="navbar-guide-narrow"><Navbar brand="seesaw" brandTo="/" label="모바일 내비게이션 예시" items={guideItems} action={{ label: 'Sign in', to: '/sign-in' }} /></div>
  </div>
}
