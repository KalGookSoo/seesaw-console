import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Scrollspy } from './Scrollspy'

const sections = [{ id: 'first', title: '첫 번째', content: '첫 내용' }, { id: 'second', title: '두 번째', content: '다음 내용' }]
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('스크롤 위치에 따라 목차를 갱신하고 마지막 구역을 표시한다', () => {
  render(<Scrollspy label="예시" sections={sections} />)
  const viewport = screen.getByRole('region', { name: '예시 내용' })
  const nav = screen.getByRole('navigation', { name: '예시 목차' })
  expect(within(nav).getByRole('link', { name: '첫 번째' })).toHaveAttribute('aria-current', 'location')
  Object.defineProperties(viewport, { scrollHeight: { value: 400 }, clientHeight: { value: 200 }, scrollTop: { value: 200, writable: true } })
  fireEvent.scroll(viewport)
  expect(within(nav).getByRole('link', { name: '두 번째' })).toHaveAttribute('aria-current', 'location')
  expect(within(nav).getByRole('link', { name: '첫 번째' })).not.toHaveAttribute('aria-current')
})

test('목차 선택은 해당 스크롤 영역만 이동하고 구역에 포커스한다', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  render(<><Scrollspy label="첫 사례" sections={sections} /><Scrollspy label="다른 사례" sections={sections} /></>)
  const viewport = screen.getByRole('region', { name: '첫 사례 내용' })
  const scrollTo = vi.fn()
  viewport.scrollTo = scrollTo
  fireEvent.click(within(screen.getByRole('navigation', { name: '첫 사례 목차' })).getByRole('link', { name: '두 번째' }))
  expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' })
  expect(within(viewport).getByRole('heading', { name: '두 번째' }).parentElement).toHaveFocus()
  expect(within(screen.getByRole('navigation', { name: '다른 사례 목차' })).getByRole('link', { name: '첫 번째' })).toHaveAttribute('aria-current', 'location')
})
