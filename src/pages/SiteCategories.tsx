import { Link } from 'react-router'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'

export function SiteCategories({ siteName }: { siteName: string }) {
  return <div className="site-categories">
    <div className="site-categories-heading"><div><p className="ws-eyebrow">CONTENT STRUCTURE</p><h2>카테고리 관리</h2><p>{siteName}의 콘텐츠 구조와 접근 권한을 관리합니다.</p></div><Button size="small" disabled>카테고리 추가</Button></div>
    <section className="site-categories-panel" aria-labelledby="category-structure-title">
      <div className="site-categories-panel-heading"><div><p className="ws-eyebrow">CATEGORIES & MENUS</p><h3 id="category-structure-title">카테고리 구조</h3><p>사이트의 카테고리와 메뉴를 계층별로 확인합니다.</p></div><Badge>준비 중</Badge></div>
      <div className="site-categories-placeholder"><span className="site-categories-placeholder-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4v14a2 2 0 0 0 2 2h2M5 8h4M5 14h4M12 6h7v4h-7zM12 16h7v4h-7z" /></svg></span><h4>카테고리 관리를 준비하고 있습니다</h4><p>사이트별 카테고리 조회와 관리 기능이 연결되면 이곳에서 구조와 설정을 확인할 수 있습니다.</p><Link to="/style-guide/organisms/category-menu-tree">카테고리 트리 살펴보기 <span aria-hidden="true">↗</span></Link></div>
    </section>
    <div className="site-categories-notes"><section><span aria-hidden="true">01</span><div><h3>콘텐츠 구조</h3><p>카테고리의 계층과 노출 설정을 한곳에서 살펴봅니다.</p></div></section><section><span aria-hidden="true">02</span><div><h3>접근 권한</h3><p>카테고리별로 회원과 비로그인 사용자의 이용 범위를 확인합니다.</p></div></section></div>
  </div>
}
