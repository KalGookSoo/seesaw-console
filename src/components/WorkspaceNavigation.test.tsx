import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { WorkspaceNavigation } from './WorkspaceNavigation'

afterEach(cleanup)

test('사이트 메뉴는 현재 위치를 표시하고 선택한 항목을 알린다', () => {
  const navigate = vi.fn()
  render(<WorkspaceNavigation scope="site" siteName="독서모임" active="dashboard" onNavigate={navigate} />)
  const nav = screen.getByRole('navigation', { name: '사이트 관리 메뉴' })
  expect(within(nav).getByRole('button', { name: '대시보드' })).toHaveAttribute('aria-current', 'page')
  fireEvent.click(within(nav).getByRole('button', { name: '카테고리 관리' }))
  expect(navigate).toHaveBeenCalledWith('categories')
})

test('전역 메뉴는 플랫폼 관리 항목을 제공한다', () => {
  render(<WorkspaceNavigation scope="global" active="sites" onNavigate={() => {}} />)
  const nav = screen.getByRole('navigation', { name: '전역 관리 메뉴' })
  expect(within(nav).getAllByRole('button').map((button) => button.textContent?.replace('→', ''))).toEqual(['대시보드', '사이트 관리', '계정 관리', '비즈니스 문의', '내 정보'])
  expect(screen.getByRole('status')).toHaveTextContent('사이트 관리')
})

test('본문을 넘기면 안내 대신 본문을 보여 준다', () => {
  render(<WorkspaceNavigation scope="global" active="sites" onNavigate={() => {}}><p>사이트 목록</p></WorkspaceNavigation>)
  expect(screen.getByText('사이트 목록')).toBeInTheDocument()
  expect(screen.queryByText('메뉴에서 작업을 선택하세요.')).not.toBeInTheDocument()
})
