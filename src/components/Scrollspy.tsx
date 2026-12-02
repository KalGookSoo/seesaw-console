import { useId, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'

export type ScrollspySection = Readonly<{ id: string; title: string; content: ReactNode }>
type ScrollspyProps = Readonly<{
  label: string
  sections: readonly ScrollspySection[]
  variant?: 'horizontal' | 'vertical' | 'steps' | 'numbered' | 'pills'
}>

export function Scrollspy({ label, sections, variant = 'horizontal' }: ScrollspyProps) {
  const instanceId = useId().replace(/:/g, '')
  const viewportRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)

  function updateActive() {
    const viewport = viewportRef.current
    if (!viewport) return
    const items = sectionRefs.current
    if (viewport.scrollHeight > viewport.clientHeight && viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 2) {
      setActive(items.length - 1)
      return
    }
    const edge = viewport.getBoundingClientRect().top + viewport.clientTop + 8
    let current = 0
    items.forEach((section, index) => { if (section && section.getBoundingClientRect().top <= edge) current = index })
    setActive(current)
  }

  function navigate(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const viewport = viewportRef.current
    const section = sectionRefs.current[index]
    if (!viewport || !section) return
    event.preventDefault()
    const top = viewport.scrollTop + section.getBoundingClientRect().top - viewport.getBoundingClientRect().top - viewport.clientTop
    viewport.scrollTo({ top: Math.max(0, top), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    section.focus({ preventScroll: true })
  }

  return <div className={`scrollspy scrollspy--${variant}`}>
    <nav className="scrollspy-nav" aria-label={`${label} 목차`}>
      {sections.map((section, index) => <a key={section.id} href={`#${instanceId}-${section.id}`} aria-current={active === index ? 'location' : undefined} onClick={(event) => navigate(event, index)}>{(variant === 'steps' || variant === 'numbered') && <span className="scrollspy-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>}{section.title}</a>)}
    </nav>
    <div ref={viewportRef} className="scrollspy-viewport" role="region" aria-label={`${label} 내용`} tabIndex={0} onScroll={updateActive}>
      {sections.map((section, index) => <section className="scrollspy-section" id={`${instanceId}-${section.id}`} key={section.id} ref={(node) => { sectionRefs.current[index] = node }} tabIndex={-1}>
        <h5>{section.title}</h5>{section.content}
      </section>)}
    </div>
  </div>
}
