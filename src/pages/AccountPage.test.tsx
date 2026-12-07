import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { SessionProvider } from '../auth/session'
import { AccountPage } from './AccountPage'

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
