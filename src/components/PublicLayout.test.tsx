import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { SessionProvider } from '../auth/session'
import { PublicLayout } from './PublicLayout'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })
function renderLayout() {
  return render(<MemoryRouter><SessionProvider><Routes><Route element={<PublicLayout />}><Route path="/" element={<p>홈</p>} /></Route></Routes></SessionProvider></MemoryRouter>)
}
test('계정 메뉴에 내 정보와 워크스페이스가 있으며 sign-out 후 sign-in으로 바뀐다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ username: 'admin', authorities: ['ROLE_ADMIN'] }) }).mockResolvedValueOnce({ ok: true, status: 204 })
  vi.stubGlobal('fetch', fetchMock)
  renderLayout()
  fireEvent.click(await screen.findByRole('button', { name: '계정 메뉴' }))
  expect(await screen.findByRole('link', { name: '내 정보' })).toHaveAttribute('href', '/account')
  expect(screen.getByRole('link', { name: '워크스페이스' })).toHaveAttribute('href', '/workspace')
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  expect(await screen.findByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in')
  expect(fetchMock.mock.calls.at(-1)?.[0]).toContain('/api/backoffice/sign-out')
})
test('인증 확인 실패를 sign-in 상태로 오인하지 않고 재시도를 제공한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')))
  renderLayout()
  expect(await screen.findByRole('button', { name: '인증 다시 확인' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
})
