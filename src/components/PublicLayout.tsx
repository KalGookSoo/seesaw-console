import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useSession } from '../auth/session'
import { Button } from './Button'
import { MenuIcon } from './MenuIcon'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './Popover'

export function PublicLayout() {
  const { status, user, signOut, restore } = useSession()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  async function handleSignOut() {
    setPending(true); setError('')
    const success = await signOut()
    setPending(false)
    if (success) navigate('/')
    else setError('로그아웃을 완료하지 못했습니다. 다시 시도해 주세요.')
  }
  return <div className="public-shell">
    <header className="public-header"><div className="public-header-inner">
      <h1><Link className="public-brand" to="/" aria-label="Seesaw 홈"><span className="public-brand-symbol" aria-hidden="true"><span /><span /></span><span>seesaw<small>console</small></span></Link></h1>
      <nav className="public-nav" aria-label="주 메뉴"><a href="/#about">서비스 소개</a><a href="/#features">주요 기능</a><NavLink to="/style-guide">스타일 가이드</NavLink><a href="/#contact">문의</a></nav>
      <div className="public-account">{status === 'loading' ? <span className="public-account-status" role="status">인증 확인 중</span> : status === 'error' ? <Button variant="secondary" size="small" onClick={() => void restore()}>인증 다시 확인</Button> : user ? <Popover><PopoverTrigger asChild><Button variant="secondary" className="public-account-trigger" aria-label="계정 메뉴"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></svg><span className="public-account-name">{user.username}</span><svg className="public-account-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg></Button></PopoverTrigger><PopoverContent className="public-account-menu" align="end" aria-label="계정 메뉴"><div className="public-account-menu-heading"><strong>{user.username}</strong><span>{user.authorities.includes('ROLE_ADMIN') ? '최고관리자' : '계정'}</span></div><nav aria-label="계정 메뉴"><PopoverClose asChild><Link to="/account"><MenuIcon name="account" />내 정보</Link></PopoverClose><PopoverClose asChild><Link to="/workspace"><MenuIcon name="workspace" />워크스페이스</Link></PopoverClose><button type="button" onClick={handleSignOut} disabled={pending}><MenuIcon name="logout" />{pending ? '처리 중…' : '로그아웃'}</button></nav></PopoverContent></Popover> : <Link className="button button--primary button--medium public-account-link" to="/sign-in">로그인</Link>}{error && <span className="public-account-error" role="alert">{error}</span>}</div>
    </div></header>
    <Outlet />
    <footer className="public-footer"><div className="public-footer-inner"><div><Link className="public-footer-brand" to="/">seesaw<span> console</span></Link><p>함께 만드는 웹사이트, 더 가벼운 운영.</p></div><nav aria-label="하단 메뉴"><Link to="/">서비스 소개</Link><Link to="/style-guide">스타일 가이드</Link><a href="/#contact">문의</a></nav><div className="public-footer-bottom"><span>© Seesaw</span><span>함께 운영하는 공간을 위해</span></div></div></footer>
  </div>
}
