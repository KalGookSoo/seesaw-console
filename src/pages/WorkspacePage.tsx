import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, useLocation, useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Button } from '../components/Button'
import { MenuIcon } from '../components/MenuIcon'
import { SiteAvatar } from '../components/SiteAvatar'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '../components/Popover'
import { SiteList } from '../components/SiteList'
import { SiteCreateDialog } from '../components/SiteCreateDialog'
import { AccountManagement } from './AccountManagement'
import { AccountDetail } from './AccountDetail'
import { SiteMembers } from './SiteMembers'
import { HelpdeskTickets } from './HelpdeskTickets'
import { SiteCategories } from './SiteCategories'
import { SiteDetail } from './SiteDetail'
import { SiteEdit } from './SiteEdit'
import { ToastProvider } from '../components/ToastProvider'
import { Offcanvas, OffcanvasContent, OffcanvasDescription, OffcanvasTitle, OffcanvasTrigger } from '../components/Offcanvas'

type Site = { id: string; name: string; domainName: string; description: string | null; profileImage?: { id: string } | null }

function WorkspaceMenu({ admin, siteName, siteId, close }: { admin: boolean; siteName?: string; siteId?: string; close?: () => void }) {
  return <nav className="ws-menu" aria-label="워크스페이스 메뉴">
    <div className="ws-menu-heading">{siteName ? '사이트 워크스페이스' : 'WORKSPACE'}</div>
    {siteName ? <><NavLink className="ws-menu-link" to={`/workspace/sites/${siteId}`} end onClick={close}><span aria-hidden="true">▦</span> 대시보드</NavLink><NavLink className="ws-menu-link" to={`/workspace/sites/${siteId}/categories`} onClick={close}><span aria-hidden="true">▤</span> 카테고리 관리</NavLink><NavLink className="ws-menu-link" to={`/workspace/sites/${siteId}/members`} onClick={close}><span aria-hidden="true">◎</span> 회원 관리</NavLink><NavLink className="ws-menu-link" to={`/workspace/sites/${siteId}/helpdesk-tickets`} onClick={close}><span aria-hidden="true">✉</span> 문의·신고</NavLink>{admin && <NavLink className="ws-menu-link" to="/workspace" end onClick={close}><span aria-hidden="true">←</span> 전역 관리</NavLink>}</> : <><NavLink className="ws-menu-link" to="/workspace" end onClick={close}><span aria-hidden="true">▦</span> 대시보드</NavLink><NavLink className="ws-menu-link" to="/workspace/sites" onClick={close}><span aria-hidden="true">▤</span> 사이트 관리</NavLink>{admin && <NavLink className="ws-menu-link" to="/workspace/accounts" onClick={close}><span aria-hidden="true">◎</span> 계정 관리</NavLink>}{admin && <NavLink className="ws-menu-link" to="/workspace/business-inquiries" onClick={close}><span aria-hidden="true">✉</span> 비즈니스 문의</NavLink>}</>}
  </nav>
}

function Dashboard({ name }: { name: string }) {
  return <div className="ws-dashboard">
    <div className="ws-breadcrumb">전역 관리 <span>/</span> 대시보드</div>
    <div className="ws-page-heading"><div><p className="ws-eyebrow">OVERVIEW</p><h2>대시보드</h2><p>{name}님, 안녕하세요. Seesaw의 운영을 한곳에서 시작하세요.</p></div><span className="ws-scope-badge"><span /> 전역 워크스페이스</span></div>
    <section className="ws-welcome" aria-labelledby="ws-welcome-title"><div><span className="ws-welcome-label">SEESAW WORKSPACE</span><h3 id="ws-welcome-title">운영의 시작을<br />더 간결하게.</h3><p>사이트와 계정을 관리하고, 필요한 사이트의 작업 공간으로 이동하세요.</p><Link to="/workspace/sites" className="ws-welcome-link">사이트 살펴보기 <span aria-hidden="true">↗</span></Link></div><div className="ws-welcome-art" aria-hidden="true"><span /><span /><i /></div></section>
    <div className="ws-section-heading"><div><p className="ws-eyebrow">QUICK ACCESS</p><h3>빠른 시작</h3></div><span>원하는 작업을 선택하세요</span></div>
    <div className="ws-action-grid"><Link to="/workspace/sites" className="ws-action-card"><span className="ws-card-icon" aria-hidden="true">▤</span><span className="ws-card-copy"><strong>사이트 관리</strong><small>전체 사이트를 확인하고 작업 공간으로 이동합니다.</small></span><span className="ws-card-arrow" aria-hidden="true">↗</span></Link><Link to="/workspace/accounts" className="ws-action-card"><span className="ws-card-icon ws-card-icon--light" aria-hidden="true">◎</span><span className="ws-card-copy"><strong>계정 관리</strong><small>사용자 계정과 접근 권한을 관리합니다.</small></span><span className="ws-card-arrow" aria-hidden="true">↗</span></Link></div>
    <section className="ws-overview"><div><p className="ws-eyebrow">AT A GLANCE</p><h3>운영 현황</h3><p>사이트와 계정의 주요 현황을 이곳에서 확인할 수 있도록 준비하고 있습니다.</p></div><span className="ws-coming">준비 중</span></section>
  </div>
}

export function WorkspacePage() {
  const { status, user, signOut, setUser, restore } = useSession()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [sites, setSites] = useState<Site[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const admin = user?.authorities.includes('ROLE_ADMIN') ?? false
  const detailMatch = location.pathname.match(/^\/workspace\/site-details\/([^/]+)(\/edit)?$/)
  const detailId = detailMatch?.[1]
  const isSiteEdit = Boolean(detailMatch?.[2])
  const siteMatch = location.pathname.match(/^\/workspace\/sites\/([^/]+)(?:(\/members)|(\/categories)(?:\/([^/]+))?|(\/helpdesk-tickets))?$/)
  const siteId = siteMatch?.[1]
  const isMembers = Boolean(siteMatch?.[2])
  const isCategories = Boolean(siteMatch?.[3])
  const categoryId = isCategories ? siteMatch?.[4] : undefined
  const isTickets = Boolean(siteMatch?.[5])
  const isBusinessInquiries = location.pathname === '/workspace/business-inquiries'
  const isSites = location.pathname === '/workspace/sites' || !!siteId || (!admin && location.pathname === '/workspace')
  const accountId = location.pathname.match(/^\/workspace\/accounts\/([^/]+)$/)?.[1]
  const isAccounts = location.pathname === '/workspace/accounts' || !!accountId
  const selected = sites.find((site) => site.id === siteId)

  async function loadSites() {
    setLoading(true); setError('')
    try {
      const result = await request('/sites')
      if (result.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!result.ok) { setError(result.status === 403 ? '사이트 목록을 조회할 권한이 없습니다.' : '사이트 목록을 불러오지 못했습니다.'); return }
      setSites(await result.json() as Site[])
    } catch { setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    finally { setLoading(false) }
  }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (status === 'signed-in' && isSites) void loadSites()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, location.pathname, isSites])
  async function handleSignOut() {
    setPending(true); setSignOutError('')
    const success = await signOut()
    setPending(false)
    if (success) navigate('/')
    else setSignOutError('로그아웃을 완료하지 못했습니다. 다시 시도해 주세요.')
  }
  if (status === 'loading') return <main className="ws-session-state"><p role="status">인증 상태를 확인하고 있습니다.</p></main>
  if (status === 'error') return <main className="ws-session-state"><p role="alert">인증 상태를 확인하지 못했습니다. 연결 상태를 확인해 주세요.</p><Button variant="secondary" onClick={() => void restore()}>다시 시도</Button><Link to="/">메인페이지로</Link></main>
  if (!user) return <Navigate to="/sign-in" replace />
  if ((isAccounts || isBusinessInquiries || detailId) && !admin) return <Navigate to="/workspace/sites" replace />
  const menu = <WorkspaceMenu admin={admin} siteName={selected?.name} siteId={siteId} close={() => setDrawerOpen(false)} />
  return <ToastProvider><div className="ws-shell"><aside className="ws-sidebar"><Link className="ws-brand" to="/workspace" aria-label="Seesaw 워크스페이스"><span className="ws-brand-mark">S</span><span><strong>seesaw</strong><small>WORKSPACE</small></span></Link>{menu}<div className="ws-sidebar-foot"><span className="ws-sidebar-dot" /> 안전한 운영 공간</div></aside>
    <div className="ws-content"><header className="ws-topbar"><div className="ws-topbar-left"><div className="ws-mobile-menu"><Offcanvas open={drawerOpen} onOpenChange={setDrawerOpen}><OffcanvasTrigger asChild><Button size="small" variant="secondary" iconOnly className="header-menu-button" aria-label="워크스페이스 메뉴 열기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h11" /></svg></Button></OffcanvasTrigger><OffcanvasContent side="left"><OffcanvasTitle>워크스페이스 메뉴</OffcanvasTitle><OffcanvasDescription>관리할 항목을 선택하세요.</OffcanvasDescription><div className="ws-drawer-menu">{menu}</div></OffcanvasContent></Offcanvas></div><Popover onOpenChange={(open) => { if (open && !isSites) void loadSites() }}><PopoverTrigger asChild><Button size="small" variant="secondary" className="ws-site-trigger" aria-label="사이트 전환"><SiteAvatar key={selected?.profileImage?.id ?? (selected ? 'site' : 'global')} imageId={selected?.profileImage?.id} global={!selected && admin} /><span className="ws-site-trigger-name">{selected ? selected.name : admin ? '전역 워크스페이스' : '사이트 선택'}</span><svg className="header-switch-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M7 7h12m-3-3 3 3-3 3M17 17H5m3-3-3 3 3 3" /></svg></Button></PopoverTrigger><PopoverContent className="public-account-menu ws-site-menu" align="start" aria-label="사이트 전환"><div className="public-account-menu-heading"><strong>사이트 전환</strong><span>관리할 사이트를 선택하세요</span></div><nav aria-label="사이트 목록">{loading ? <p role="status">사이트를 불러오는 중입니다.</p> : error ? <><p role="alert">{error}</p><button type="button" onClick={loadSites}><MenuIcon name="retry" />다시 시도</button></> : sites.length ? sites.map((site) => <PopoverClose asChild key={site.id}><Link to={`/workspace/sites/${site.id}`} aria-current={site.id === siteId ? 'page' : undefined}><span className="ws-site-item-label"><SiteAvatar key={site.profileImage?.id ?? site.id} imageId={site.profileImage?.id} /><span>{site.name}</span></span>{site.id === siteId && <svg className="ws-site-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>}</Link></PopoverClose>) : <p>접근 가능한 사이트가 없습니다.</p>}{admin && <PopoverClose asChild><Link to="/workspace"><span className="ws-site-item-label"><MenuIcon name="workspace" /><span>전역 워크스페이스</span></span></Link></PopoverClose>}</nav></PopoverContent></Popover></div><div className="ws-topbar-actions"><Popover><PopoverTrigger asChild><Button size="small" variant="secondary" iconOnly className="public-account-trigger header-account-button" aria-label="계정 메뉴"><span className="ws-user-avatar" aria-hidden="true">{Array.from(user.username)[0]?.toUpperCase()}</span></Button></PopoverTrigger><PopoverContent className="public-account-menu" align="end" aria-label="계정 메뉴"><div className="public-account-menu-heading"><strong>{user.username}</strong><span>{admin ? '최고관리자' : '계정'}</span></div><nav aria-label="계정 메뉴"><PopoverClose asChild><Link to="/account"><MenuIcon name="account" />내 정보</Link></PopoverClose><PopoverClose asChild><Link to="/"><MenuIcon name="home" />메인페이지</Link></PopoverClose><button type="button" onClick={handleSignOut} disabled={pending}><MenuIcon name="logout" />{pending ? '처리 중…' : '로그아웃'}</button></nav></PopoverContent></Popover></div></header>{signOutError && <p className="ws-signout-error" role="alert">{signOutError}</p>}
      <main className="ws-main">{isBusinessInquiries ? <><div className="ws-breadcrumb">전역 관리 <span>/</span> 비즈니스 문의</div><HelpdeskTickets path="/business-inquiries" eyebrow="BUSINESS INQUIRIES" title="비즈니스 문의" description="콘솔 문의 페이지에서 접수된 비즈니스 문의를 확인합니다. 답변은 회신 이메일로 직접 보내 주세요." /></> : detailId ? isSiteEdit ? <SiteEdit siteId={detailId} /> : <SiteDetail siteId={detailId} /> : !admin && location.pathname === '/workspace' ? <Navigate to="/workspace/sites" replace /> : isSites ? <><div className="ws-breadcrumb">{admin ? '전역 관리' : '워크스페이스'} <span>/</span> {siteId ? '사이트' : '사이트 관리'}</div>{siteId ? loading ? <p role="status">사이트 권한을 확인하고 있습니다.</p> : error ? <div role="alert">{error} <Button size="small" variant="secondary" onClick={loadSites}>다시 시도</Button></div> : selected ? isMembers ? <SiteMembers key={siteId} siteId={siteId!} siteName={selected.name} /> : isCategories ? <SiteCategories key={siteId} siteId={siteId!} siteName={selected.name} categoryId={categoryId} /> : isTickets ? <HelpdeskTickets key={siteId} path={`/sites/${siteId}/helpdesk-tickets`} eyebrow="HELPDESK" title="문의·신고" description={`${selected.name}에 접수된 1:1 문의와 신고를 확인합니다. 답변은 회신 이메일로 직접 보내 주세요.`} filterable /> : <div className="ws-dashboard"><div className="ws-page-heading"><div><p className="ws-eyebrow">SITE DASHBOARD</p><h2>{selected.name}</h2><p>사이트 대시보드</p></div></div><section className="ws-overview"><div><h3>사이트 운영 현황</h3><p>대시보드에 표시할 내용을 준비하고 있습니다.</p></div><span className="ws-coming">준비 중</span></section></div> : <div className="ws-empty-page"><h2>접근 가능한 사이트가 아닙니다.</h2><Link to="/workspace/sites">사이트 목록으로</Link></div> : <SiteList variant={admin ? 'admin' : 'assigned'} sites={sites.map((site) => ({ id: site.id, siteId: site.id, name: site.name, domain: site.domainName, description: site.description, role: admin ? '최고관리자' : '운영 권한', canEdit: admin }))} loading={loading} error={error} onRetry={loadSites} onCreate={() => setCreateOpen(true)} onDetails={(id) => navigate(`/workspace/site-details/${id}`)} onEdit={(id) => navigate(`/workspace/site-details/${id}/edit`)} onSelect={(id) => navigate(`/workspace/sites/${id}`)} />}</> : isAccounts ? accountId ? <AccountDetail accountId={accountId} /> : <AccountManagement /> : location.pathname === '/workspace' ? <Dashboard name={user.username} /> : <div className="ws-empty-page"><h2>페이지를 찾을 수 없습니다.</h2><Link to="/workspace">워크스페이스로</Link></div>}</main>
    {createOpen && <SiteCreateDialog onClose={() => setCreateOpen(false)} onCreated={(id) => { setCreateOpen(false); navigate(`/workspace/sites/${id}`) }} />}
    </div></div></ToastProvider>
}
