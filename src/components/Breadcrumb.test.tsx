import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Breadcrumb } from './Breadcrumb'

let onResize: () => void
beforeEach(() => {
  let first = true
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { if (first) { onResize = callback; first = false } }
    observe() {}
    disconnect() {}
  })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

test('상위 경로는 링크이고 현재 페이지는 링크가 아닌 현재 위치로 표시한다', () => {
  render(<MemoryRouter><Breadcrumb items={[{ label: '홈', to: '/' }, { label: '사이트', to: '/sites' }]} current="설정" /></MemoryRouter>)
  const nav = screen.getByRole('navigation', { name: '현재 위치' })
  expect(nav.querySelectorAll('ol')).toHaveLength(1)
  expect(within(nav).getByRole('link', { name: '홈' })).toHaveAttribute('href', '/')
  expect(within(nav).getByRole('link', { name: '사이트' })).toHaveAttribute('href', '/sites')
  expect(nav.querySelector('[aria-current="page"]')).toHaveTextContent('설정')
  expect(within(nav).queryByRole('link', { name: '설정' })).not.toBeInTheDocument()
  expect(within(nav).getAllByRole('listitem')).toHaveLength(3)
})

test('상위 경로가 없어도 현재 위치를 표시한다', () => {
  render(<MemoryRouter><Breadcrumb items={[]} current="홈" label="홈 위치" /></MemoryRouter>)
  expect(screen.getByRole('navigation', { name: '홈 위치' }).querySelector('[aria-current="page"]')).toHaveTextContent('홈')
})

test('공간이 부족하면 중간 경로를 팝오버에 담고 넓어지면 복원한다', () => {
  let width = 100
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width)
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(300)
  render(<MemoryRouter><Breadcrumb items={[{ label: '홈', to: '/' }, { label: '사이트', to: '/sites' }, { label: '게시글', to: '/articles' }]} current="상세" /></MemoryRouter>)
  const trigger = screen.getByRole('button', { name: '숨겨진 상위 경로 보기' })
  fireEvent.click(trigger)
  const popup = screen.getByRole('dialog', { name: '상위 경로' })
  expect(within(popup).getByRole('link', { name: '사이트' })).toHaveAttribute('href', '/sites')
  expect(within(popup).getByRole('link', { name: '게시글' })).toHaveAttribute('href', '/articles')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog', { name: '상위 경로' })).not.toBeInTheDocument()
  width = 500
  act(() => onResize())
  expect(screen.queryByRole('button', { name: '숨겨진 상위 경로 보기' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: '사이트' })).toBeInTheDocument()
})
