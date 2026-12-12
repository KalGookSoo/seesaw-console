import { useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from './Button'
import { Offcanvas, OffcanvasContent, OffcanvasDescription, OffcanvasTitle, OffcanvasTrigger } from './Offcanvas'

type WorkspaceMenuItem = Readonly<{ id: string; label: string }>
type WorkspaceMenuGroup = Readonly<{ label: string; items: readonly WorkspaceMenuItem[] }>
type WorkspaceNavigationProps = Readonly<{
  scope: 'global' | 'site'
  siteName?: string
  active: string
  onNavigate: (id: string) => void
  /** 본문. 없으면 선택한 메뉴 이름을 보여 준다. */
  children?: ReactNode
}>

const globalGroups: readonly WorkspaceMenuGroup[] = [
  { label: '플랫폼 관리', items: [{ id: 'dashboard', label: '대시보드' }, { id: 'sites', label: '사이트 관리' }, { id: 'accounts', label: '계정 관리' }, { id: 'inquiries', label: '비즈니스 문의' }] },
  { label: '내 계정', items: [{ id: 'account', label: '내 정보' }] }
]
const siteGroups: readonly WorkspaceMenuGroup[] = [
  { label: '사이트', items: [{ id: 'dashboard', label: '대시보드' }, { id: 'categories', label: '카테고리 관리' }, { id: 'members', label: '회원 관리' }, { id: 'tickets', label: '문의·신고' }] },
  { label: '내 계정', items: [{ id: 'account', label: '내 정보' }] }
]

function Menu({ scope, active, onNavigate }: WorkspaceNavigationProps) {
  const groups = scope === 'global' ? globalGroups : siteGroups
  return <nav className="workspace-menu" aria-label={scope === 'global' ? '전역 관리 메뉴' : '사이트 관리 메뉴'}>{groups.map((group) => <section key={group.label}><h5>{group.label}</h5>{group.items.map((item) => <button key={item.id} type="button" className="workspace-menu-item" aria-current={active === item.id ? 'page' : undefined} onClick={() => onNavigate(item.id)}><span>{item.label}</span>{active === item.id && <span aria-hidden="true">→</span>}</button>)}</section>)}</nav>
}

export function WorkspaceNavigation(props: WorkspaceNavigationProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const title = props.scope === 'global' ? '전역 관리' : props.siteName || '사이트 선택'
  return <div className="workspace-nav-example"><header className="workspace-nav-header"><div className="workspace-nav-brand"><span className="workspace-nav-mark" aria-hidden="true">S</span><div><strong>seesaw <span>console</span></strong><small>{title}</small></div></div><div className="workspace-nav-mobile"><Offcanvas open={drawerOpen} onOpenChange={setDrawerOpen}><OffcanvasTrigger asChild><Button size="small" variant="secondary" iconOnly aria-label="워크스페이스 메뉴 열기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg></Button></OffcanvasTrigger><OffcanvasContent side="left"><OffcanvasTitle>워크스페이스 메뉴</OffcanvasTitle><OffcanvasDescription>{title}</OffcanvasDescription><div className="workspace-nav-drawer"><Menu {...props} onNavigate={(id) => { props.onNavigate(id); setDrawerOpen(false) }} /></div></OffcanvasContent></Offcanvas></div></header><div className="workspace-nav-layout"><aside className="workspace-nav-sidebar"><Menu {...props} /></aside><div className="workspace-nav-main">{props.children ?? <><p className="workspace-nav-context">{props.scope === 'global' ? 'PLATFORM' : 'SITE WORKSPACE'}</p><h5>{props.scope === 'global' ? '전역 워크스페이스' : title}</h5><p>메뉴에서 작업을 선택하세요.</p><div className="workspace-nav-current" role="status">선택한 메뉴: {((props.scope === 'global' ? globalGroups : siteGroups).flatMap((group) => group.items).find((item) => item.id === props.active)?.label) || '없음'}</div></>}</div></div></div>
}
