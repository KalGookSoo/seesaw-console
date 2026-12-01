import { useRef, useState } from 'react'
import type { ReactNode } from 'react'

type Slide = { id: string; label: string; content: ReactNode }
type CarouselProps = { label: string; slides: Slide[]; variant?: 'feature' | 'cards' | 'quote' }

export function Carousel({ label, slides, variant = 'feature' }: CarouselProps) {
  const [index, setIndex] = useState(0)
  const startX = useRef<number | null>(null)
  const current = Math.min(index, Math.max(slides.length - 1, 0))
  if (!slides.length) return null

  function move(step: number) { setIndex((value) => Math.max(0, Math.min(slides.length - 1, value + step))) }
  return <section className={`carousel carousel--${variant}`} role="region" aria-roledescription="캐러셀" aria-label={label} tabIndex={0} onKeyDown={(event) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
  }}>
    <div className="carousel-stage" onPointerDown={(event) => { if (event.pointerType === 'touch') startX.current = event.clientX }} onPointerUp={(event) => { if (startX.current !== null) { const distance = event.clientX - startX.current; if (Math.abs(distance) > 50) move(distance < 0 ? 1 : -1); startX.current = null } }} onPointerCancel={() => { startX.current = null }}>
      <div className="carousel-slide" role="group" aria-roledescription="슬라이드" aria-label={`${current + 1} / ${slides.length}: ${slides[current].label}`} key={slides[current].id}>{slides[current].content}</div>
    </div>
    {slides.length > 1 && <div className="carousel-controls"><div className="carousel-dots" role="group" aria-label="슬라이드 선택">{slides.map((slide, position) => <button type="button" key={slide.id} className="carousel-dot" aria-label={`${position + 1}번: ${slide.label}`} aria-current={position === current ? 'true' : undefined} onClick={() => setIndex(position)} />)}</div><div className="carousel-navigation"><span className="carousel-count" aria-live="polite" aria-atomic="true">{current + 1} / {slides.length}</span><button type="button" className="carousel-arrow" aria-label="이전 슬라이드" disabled={current === 0} onClick={() => move(-1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button><button type="button" className="carousel-arrow" aria-label="다음 슬라이드" disabled={current === slides.length - 1} onClick={() => move(1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></button></div></div>}
  </section>
}
