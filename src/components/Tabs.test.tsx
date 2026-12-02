import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { TabsGuide } from './TabsGuide'

afterEach(cleanup)

test('탭을 선택하면 연결된 콘텐츠가 표시된다', () => {
  render(<MemoryRouter><TabsGuide /></MemoryRouter>)
  const list = screen.getByRole('tablist', { name: '사이트 정보' })
  fireEvent.mouseDown(within(list).getByRole('tab', { name: '활동' }), { button: 0 })
  expect(within(list).getByRole('tab', { name: '활동' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.getByRole('tabpanel', { name: '활동' })).toHaveTextContent('최근 활동')
  expect(screen.queryByRole('tabpanel', { name: '개요' })).not.toBeInTheDocument()
})

test('비활성 탭은 선택할 수 없고 페이지 이동은 링크로 제공한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/organisms/tabs']}><TabsGuide /></MemoryRouter>)
  expect(screen.getByRole('tab', { name: '보관됨' })).toBeDisabled()
  const nav = screen.getByRole('navigation', { name: '스타일 가이드 분류' })
  expect(within(nav).getByRole('link', { name: 'Organisms' })).toHaveAttribute('aria-current', 'page')
  expect(within(nav).getByRole('link', { name: 'Atoms' })).toHaveAttribute('href', '/style-guide/atoms')
})
