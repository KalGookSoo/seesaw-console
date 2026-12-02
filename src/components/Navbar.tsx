import { useId, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { Button } from './Button'

type NavbarItem = Readonly<{ label: string; to: string; end?: boolean }>
type NavbarProps = Readonly<{
  brand: string
  brandTo: string
  label: string
  items: readonly NavbarItem[]
  action?: Readonly<{ label: string; to: string }>
}>

export function Navbar({ brand, brandTo, label, items, action }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  return <div className="navbar-container"><nav className="navbar" aria-label={label} onKeyDown={(event) => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      event.currentTarget.querySelector<HTMLButtonElement>('.navbar-toggle')?.focus()
    }
  }}>
    <div className="navbar-top"><Link className="navbar-brand" to={brandTo} onClick={() => setOpen(false)}>{brand}</Link><Button size="small" variant="secondary" iconOnly className="navbar-toggle" aria-expanded={open} aria-controls={menuId} aria-label={open ? '메뉴 닫기' : '메뉴 열기'} onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}</svg></Button></div>
    <div className={`navbar-menu${open ? ' navbar-menu--open' : ''}`} id={menuId}><div className="navbar-menu-inner"><div className="navbar-links">{items.map((item) => <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)}>{item.label}</NavLink>)}</div>{action && <Link className="button button--small button--secondary navbar-action" to={action.to} onClick={() => setOpen(false)}>{action.label}<span aria-hidden="true"> ↗</span></Link>}</div></div>
  </nav></div>
}
