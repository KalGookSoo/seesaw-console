import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { WorkspaceNavigation } from './WorkspaceNavigation'

afterEach(cleanup)

test('사이트 메뉴는 유즈케이스 항목을 선택하고 예정 항목을 비활성화한다', () => {
  const navigate = vi.fn()
  render(<WorkspaceNavigation scope="site" siteName="독서모임" active="select" onNavigate={navigate} />)
  const nav = screen.getByRole('navigation', { name: '사이트 관리 메뉴' })
  expect(within(nav).getByRole('button', { name: '사이트 선택 및 전환' })).toHaveAttribute('aria-current', 'page')
  expect(within(nav).getByRole('button', { name: '게시글 (예정)' })).toBeDisabled()
  fireEvent.click(within(nav).getByRole('button', { name: '사이트 정보 수정' }))
  expect(navigate).toHaveBeenCalledWith('settings')
})

test('전역 메뉴는 사이트 및 패스워드 발급을 제공한다', () => {
  render(<WorkspaceNavigation scope="global" active="sites" onNavigate={() => {}} />)
  const nav = screen.getByRole('navigation', { name: '전역 관리 메뉴' })
  expect(within(nav).getByRole('button', { name: '사이트 관리' })).toBeEnabled()
  expect(within(nav).getByRole('button', { name: '패스워드 발급' })).toBeEnabled()
  expect(within(nav).getByRole('button', { name: '계정 목록 (예정)' })).toBeDisabled()
})
