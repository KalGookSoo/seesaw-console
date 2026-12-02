import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { NavbarGuide } from './NavbarGuide'

afterEach(cleanup)

test('현재 경로와 링크를 표시한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/organisms/navbar']}><NavbarGuide /></MemoryRouter>)
  const nav = screen.getByRole('navigation', { name: '기본 내비게이션 예시' })
  expect(within(nav).getByRole('link', { name: '컴포넌트' })).toHaveAttribute('aria-current', 'page')
  expect(within(nav).getByRole('link', { name: '디자인 토큰' })).toHaveAttribute('href', '/style-guide/foundation')
})

test('메뉴 버튼과 Escape로 열고 닫는다', () => {
  render(<MemoryRouter><NavbarGuide /></MemoryRouter>)
  const nav = screen.getByRole('navigation', { name: '모바일 내비게이션 예시' })
  const trigger = within(nav).getByRole('button', { name: '메뉴 열기' })
  fireEvent.click(trigger)
  expect(trigger).toHaveAttribute('aria-expanded', 'true')
  expect(within(nav).getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  fireEvent.keyDown(trigger, { key: 'Escape' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(trigger).toHaveFocus()
})
