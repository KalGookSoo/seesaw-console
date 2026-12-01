import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SignInForm } from './SignInForm'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('필수 값이 없으면 첫 번째 입력에 포커스하고 제출하지 않는다', () => {
  const submit = vi.fn()
  render(<SignInForm onSubmit={submit} />)
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(screen.getByPlaceholderText('아이디를 입력하세요')).toHaveFocus()
  expect(screen.getByPlaceholderText('아이디를 입력하세요')).toHaveAttribute('aria-invalid', 'true')
  expect(submit).not.toHaveBeenCalled()
  fireEvent.change(screen.getByPlaceholderText('아이디를 입력하세요'), { target: { value: 'user' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(screen.getByPlaceholderText('패스워드를 입력하세요')).toHaveFocus()
})

test('유효한 자격 증명을 전달하고 패스워드 표시를 전환한다', () => {
  const submit = vi.fn()
  render(<SignInForm onSubmit={submit} />)
  const password = screen.getByPlaceholderText('패스워드를 입력하세요')
  fireEvent.change(screen.getByPlaceholderText('아이디를 입력하세요'), { target: { value: ' user ' } })
  fireEvent.change(password, { target: { value: ' sample password ' } })
  fireEvent.click(screen.getByRole('button', { name: '패스워드 보기' }))
  expect(password).toHaveAttribute('type', 'text')
  expect(screen.getByRole('button', { name: '패스워드 숨기기' })).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(submit).toHaveBeenCalledWith({ username: 'user', password: ' sample password ' })
})

test('대기 중에는 제출할 수 없고 인증 오류를 안내한다', () => {
  const submit = vi.fn()
  const { rerender } = render(<SignInForm onSubmit={submit} pending />)
  expect(screen.getByRole('button', { name: '확인 중…' })).toBeDisabled()
  expect(screen.getByRole('form', { name: 'Sign in' })).toHaveAttribute('aria-busy', 'true')
  rerender(<SignInForm onSubmit={submit} error="아이디 또는 패스워드를 확인해 주세요." />)
  expect(screen.getByRole('alert')).toHaveTextContent('아이디 또는 패스워드')
  const password = screen.getByPlaceholderText('패스워드를 입력하세요')
  expect(password).toHaveFocus()
  expect(password).toHaveAttribute('aria-invalid', 'true')
  expect(password).toHaveAccessibleDescription('아이디 또는 패스워드를 확인해 주세요.')
  expect(screen.getByRole('alert')).toHaveClass('visually-hidden')
})
