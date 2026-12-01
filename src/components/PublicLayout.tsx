import { Link, NavLink, Outlet } from 'react-router'

export function PublicLayout() {
  return <div className="public-shell">
    <header className="public-header"><div className="public-header-inner">
      <h1><Link className="public-brand" to="/" aria-label="Seesaw 홈"><span className="public-brand-symbol" aria-hidden="true"><span /><span /></span><span>seesaw<small>console</small></span></Link></h1>
      <nav className="public-nav" aria-label="주 메뉴"><a href="/#about">서비스 소개</a><a href="/#features">주요 기능</a><NavLink to="/style-guide">스타일 가이드</NavLink><a href="/#contact">문의</a></nav>
      <Link className="public-signin" to="/sign-in">Sign in <span aria-hidden="true">↗</span></Link>
    </div></header>
    <Outlet />
    <footer className="public-footer"><div className="public-footer-inner"><div><Link className="public-footer-brand" to="/">seesaw<span> console</span></Link><p>함께 만드는 웹사이트, 더 가벼운 운영.</p></div><nav aria-label="하단 메뉴"><Link to="/">서비스 소개</Link><Link to="/style-guide">스타일 가이드</Link><a href="/#contact">문의</a></nav><div className="public-footer-bottom"><span>© Seesaw</span><span>함께 운영하는 공간을 위해</span></div></div></footer>
  </div>
}
