import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SignInPage } from './SignInPage'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('sign-in 후 권고를 보여주고 sign-out을 요청한다', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 401 })
    .mockResolvedValueOnce({ ok: false, status: 401 })
    .mockResolvedValueOnce({ ok: true, status: 204 })
    .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ username: 'test', authorities: [] }) })
    .mockResolvedValueOnce({ ok: true, status: 204 })
  vi.stubGlobal('fetch', fetchMock)
  render(<SignInPage />)
  const username = await screen.findByPlaceholderText('아이디를 입력하세요')
  fireEvent.change(username, { target: { value: 'test' } })
  fireEvent.change(screen.getByPlaceholderText('패스워드를 입력하세요'), { target: { value: 'sample' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(await screen.findByText('패스워드를 확인해 주세요')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '나중에' }))
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument())
  expect(fetchMock.mock.calls.at(-1)?.[0]).toContain('/api/backoffice/sign-out')
})
