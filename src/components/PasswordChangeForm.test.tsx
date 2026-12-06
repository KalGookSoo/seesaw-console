import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { PasswordChangeForm } from './PasswordChangeForm'
import { PasswordChangeGuide } from './PasswordChangeGuide'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('필수 입력과 확인 불일치를 검사하고 유효할 때만 제출한다', () => {
  const submit = vi.fn()
  render(<PasswordChangeForm onSubmit={submit} />)
  fireEvent.click(screen.getByRole('button', { name: '패스워드 변경' }))
  expect(screen.getByPlaceholderText('현재 패스워드를 입력하세요')).toHaveFocus()
  fireEvent.change(screen.getByPlaceholderText('현재 패스워드를 입력하세요'), { target: { value: 'old' } })
  fireEvent.change(screen.getByPlaceholderText('새 패스워드를 입력하세요'), { target: { value: 'new' } })
  fireEvent.change(screen.getByPlaceholderText('새 패스워드를 다시 입력하세요'), { target: { value: 'different' } })
  fireEvent.click(screen.getByRole('button', { name: '패스워드 변경' }))
  expect(screen.getByPlaceholderText('새 패스워드를 다시 입력하세요')).toHaveAttribute('aria-invalid', 'true')
  expect(submit).not.toHaveBeenCalled()
  fireEvent.change(screen.getByPlaceholderText('새 패스워드를 다시 입력하세요'), { target: { value: 'new' } })
  fireEvent.click(screen.getByRole('button', { name: '패스워드 변경' }))
  expect(submit).toHaveBeenCalledWith({ currentPassword: 'old', newPassword: 'new' })
})

test('보기 전환과 권고 건너뛰기 예시가 동작한다', () => {
  const { unmount } = render(<PasswordChangeForm onSubmit={() => {}} />)
  fireEvent.click(screen.getByRole('button', { name: '현재 패스워드 보기' }))
  expect(screen.getByPlaceholderText('현재 패스워드를 입력하세요')).toHaveAttribute('type', 'text')
  unmount()
  render(<PasswordChangeGuide />)
  fireEvent.click(screen.getByRole('button', { name: '나중에' }))
  expect(screen.getByText('실제 서비스에서는 워크스페이스로 계속 이동합니다.')).toBeInTheDocument()
})
