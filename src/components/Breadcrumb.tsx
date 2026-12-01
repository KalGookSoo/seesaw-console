import { Link } from 'react-router'

type BreadcrumbItem = { label: string; to: string }

type BreadcrumbProps = {
  items: BreadcrumbItem[]
  current: string
  label?: string
}

export function Breadcrumb({ items, current, label = '현재 위치' }: BreadcrumbProps) {
  return <nav className="breadcrumb" aria-label={label}>
    <ol className="breadcrumb-list">
      {items.map((item, index) => <li className="breadcrumb-item" key={`${item.to}-${index}`}><Link to={item.to}>{item.label}</Link><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></li>)}
      <li className="breadcrumb-current" aria-current="page">{current}</li>
    </ol>
  </nav>
}
