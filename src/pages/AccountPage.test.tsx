import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SessionProvider } from '../auth/session'
import { AccountPage } from './AccountPage'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
function renderPage() {
  render(<MemoryRouter initialEntries={['/account']}><SessionProvider><Routes><Route path="/account" element={<AccountPage />} /><Route path="/sign-in" element={<p>Sign in 화면</p>} /></Routes></SessionProvider></MemoryRouter>)
}
test('인증된 사용자의 계정 정보를 표시한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ username: 'admin', email: 'user@example.test', authorities: ['ROLE_ADMIN'] }) }))
  renderPage()
  expect(await screen.findByText('admin')).toBeInTheDocument()
  expect(screen.getByText('user@example.test')).toBeInTheDocument()
  expect(screen.getByText('최고관리자')).toBeInTheDocument()
})
test('인증되지 않은 사용자는 sign-in으로 이동한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }))
  renderPage()
  expect(await screen.findByText('Sign in 화면')).toBeInTheDocument()
})

test('현재 패스워드를 확인하고 성공하면 다시 sign-in한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ username: 'user', authorities: [] }) }).mockResolvedValueOnce({ ok: true, status: 204 })
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '만료일 연장' }))
  fireEvent.change(screen.getByLabelText(/현재 패스워드/), { target: { value: 'old-pass' } })
  fireEvent.click(screen.getByRole('button', { name: '만료일 연장하기' }))
  expect(await screen.findByText('Sign in 화면')).toBeInTheDocument()
  expect(fetchMock.mock.calls[1][0]).toMatch(/\/password-expiration\/extend$/)
  expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ currentPassword: 'old-pass' })
})

test('잘못된 패스워드는 모달에서 안내하고 인증을 유지한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ username: 'user', authorities: [] }) }).mockResolvedValueOnce({ ok: false, status: 422 }))
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '만료일 연장' }))
  fireEvent.change(screen.getByLabelText(/현재 패스워드/), { target: { value: 'wrong' } })
  fireEvent.click(screen.getByRole('button', { name: '만료일 연장하기' }))
  expect(await screen.findByLabelText(/현재 패스워드/)).toHaveAttribute('aria-invalid', 'true')
  expect(screen.queryByText('Sign in 화면')).not.toBeInTheDocument()
})
