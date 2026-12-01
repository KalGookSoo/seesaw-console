import * as Popover from '@radix-ui/react-popover'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

type BreadcrumbItem = { label: string; to: string }

type BreadcrumbProps = {
  items: BreadcrumbItem[]
  current: string
  label?: string
}

function Separator() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
}

export function Breadcrumb({ items, current, label = '현재 위치' }: BreadcrumbProps) {
  const containerRef = useRef<HTMLElement>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const update = () => {
      if (items.length < 2) { setCollapsed(false); return }
      const measure = document.createElement('ol')
      measure.className = 'breadcrumb-list breadcrumb-measure'
      measure.setAttribute('aria-hidden', 'true')
      measure.style.cssText = 'position:fixed;left:-10000px;top:0;width:max-content;max-width:none;visibility:hidden;pointer-events:none;flex-wrap:nowrap;white-space:nowrap'
      for (const item of items) {
        const entry = document.createElement('li')
        entry.className = 'breadcrumb-item'
        const text = document.createElement('span')
        text.textContent = item.label
        const separator = document.createElement('span')
        separator.style.cssText = 'width:1rem;height:1rem;flex:none'
        entry.append(text, separator)
        measure.append(entry)
      }
      const last = document.createElement('li')
      last.className = 'breadcrumb-current'
      last.textContent = current
      measure.append(last)
      container.append(measure)
      const needsCollapse = measure.scrollWidth > container.clientWidth
      measure.remove()
      setCollapsed(needsCollapse)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [items, current])

  const visibleItems = collapsed ? items.slice(0, 1) : items
  const hiddenItems = collapsed ? items.slice(1) : []
  return <nav ref={containerRef} className="breadcrumb" aria-label={label}>
    <ol className="breadcrumb-list">
      {visibleItems.map((item, index) => <li className="breadcrumb-item" key={`${item.to}-${index}`}><Link to={item.to}>{item.label}</Link><Separator /></li>)}
      {hiddenItems.length > 0 && <li className="breadcrumb-item"><Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger className="breadcrumb-expand" aria-label="숨겨진 상위 경로 보기">···</Popover.Trigger>
        <Popover.Portal><Popover.Content className="breadcrumb-popover" sideOffset={6} collisionPadding={12} align="start" aria-label="상위 경로">
          <ul>{hiddenItems.map((item, index) => <li key={`${item.to}-${index}`}><Link to={item.to} onClick={() => setOpen(false)}>{item.label}</Link></li>)}</ul>
        </Popover.Content></Popover.Portal>
      </Popover.Root><Separator /></li>}
      <li className="breadcrumb-current" aria-current="page">{current}</li>
    </ol>
  </nav>
}
