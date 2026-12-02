import { useState } from 'react'
import { Button } from './Button'
import { Offcanvas, OffcanvasContent, OffcanvasDescription, OffcanvasTitle, OffcanvasTrigger } from './Offcanvas'

type WorkspaceMenuItem = Readonly<{ id: string; label: string; planned?: boolean }>
type WorkspaceMenuGroup = Readonly<{ label: string; items: readonly WorkspaceMenuItem[] }>
type WorkspaceNavigationProps = Readonly<{
  scope: 'global' | 'site'
  siteName?: string
  active: string
  onNavigate: (id: string) => void
}>

const globalGroups: readonly WorkspaceMenuGroup[] = [
  { label: '플랫폼 관리', items: [{ id: 'sites', label: '사이트 관리' }, { id: 'accounts', label: '패스워드 발급' }, { id: 'users', label: '계정 목록', planned: true }, { id: 'system', label: '시스템 상태', planned: true }] },
  { label: '내 계정', items: [{ id: 'password', label: '패스워드 변경' }] }
]
const siteGroups: readonly WorkspaceMenuGroup[] = [
  { label: '사이트', items: [{ id: 'select', label: '사이트 선택 및 전환' }, { id: 'settings', label: '사이트 정보 수정' }, { id: 'roles', label: '관리자 권한 관리' }, { id: 'dashboard', label: '대시보드', planned: true }] },
  { label: '콘텐츠', items: [{ id: 'articles', label: '게시글', planned: true }, { id: 'replies', label: '댓글', planned: true }, { id: 'categories', label: '카테고리', planned: true }, { id: 'events', label: '일정', planned: true }, { id: 'attachments', label: '첨부파일', planned: true }] },
  { label: '운영', items: [{ id: 'notifications', label: '알림', planned: true }, { id: 'search', label: '검색', planned: true }] },
  { label: '내 계정', items: [{ id: 'password', label: '패스워드 변경' }] }
]

function Menu({ scope, active, onNavigate }: WorkspaceNavigationProps) {
  const groups = scope === 'global' ? globalGroups : siteGroups
  return <nav className="workspace-menu" aria-label={scope === 'global' ? '전역 관리 메뉴' : '사이트 관리 메뉴'}>{groups.map((group) => <section key={group.label}><h5>{group.label}</h5>{group.items.map((item) => <button key={item.id} type="button" className="workspace-menu-item" disabled={item.planned} aria-current={active === item.id ? 'page' : undefined} onClick={() => onNavigate(item.id)}><span>{item.label}{item.planned && ' (예정)'}</span>{!item.planned && active === item.id && <span aria-hidden="true">→</span>}</button>)}</section>)}</nav>
}

export function WorkspaceNavigation(props: WorkspaceNavigationProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const title = props.scope === 'global' ? '전역 관리' : props.siteName || '사이트 선택'
  return <div className="workspace-nav-example"><header className="workspace-nav-header"><div className="workspace-nav-brand"><span className="workspace-nav-mark" aria-hidden="true">S</span><div><strong>seesaw <span>console</span></strong><small>{title}</small></div></div><div className="workspace-nav-mobile"><Offcanvas open={drawerOpen} onOpenChange={setDrawerOpen}><OffcanvasTrigger asChild><Button size="small" variant="secondary" iconOnly aria-label="워크스페이스 메뉴 열기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg></Button></OffcanvasTrigger><OffcanvasContent side="left"><OffcanvasTitle>워크스페이스 메뉴</OffcanvasTitle><OffcanvasDescription>{title}</OffcanvasDescription><div className="workspace-nav-drawer"><Menu {...props} onNavigate={(id) => { props.onNavigate(id); setDrawerOpen(false) }} /></div></OffcanvasContent></Offcanvas></div></header><div className="workspace-nav-layout"><aside className="workspace-nav-sidebar"><Menu {...props} /></aside><div className="workspace-nav-main"><p className="workspace-nav-context">{props.scope === 'global' ? 'PLATFORM' : 'SITE WORKSPACE'}</p><h5>{props.scope === 'global' ? '전역 워크스페이스' : title}</h5><p>메뉴에서 작업을 선택하세요.</p><div className="workspace-nav-current" role="status">선택한 메뉴: {([...globalGroups, ...siteGroups].flatMap((group) => group.items).find((item) => item.id === props.active)?.label) || '없음'}</div></div></div></div>
}
