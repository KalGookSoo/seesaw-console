import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SignInPage } from './SignInPage'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, value?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => value })
const profile = (expiry: string | null, authorities: string[] = []) => ({ user: { username: 'test', authorities }, credentialsExpiredDate: expiry, serverTime: '2026-12-07T12:00:00' })
async function submit() {
  fireEvent.change(await screen.findByPlaceholderText('아이디를 입력하세요'), { target: { value: 'test' } })
  fireEvent.change(screen.getByPlaceholderText('패스워드를 입력하세요'), { target: { value: 'sample' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}
test('만료가 한 달 이내이면 권고하고 건너뛴 뒤 사이트를 선택한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(204)).mockResolvedValueOnce(response(200, profile('2027-01-07T12:00:00'))).mockResolvedValue(response(200, [{ id: 'site-1', name: '사이트 하나', domainName: 'example.test', description: null }]))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={['/sign-in']}><SignInPage /></MemoryRouter>)
  await submit()
  expect(await screen.findByText('패스워드를 확인해 주세요')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '나중에' }))
  expect(await screen.findByText('사이트 하나')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '사이트 하나 선택' }))
  expect(await screen.findByText('사이트 관리 화면을 준비하고 있습니다.')).toBeInTheDocument()
})
test('한 달보다 오래 남은 최고관리자는 권고 없이 전역 워크스페이스로 진입한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(204)).mockResolvedValueOnce(response(200, profile('2027-02-07T12:00:00', ['ROLE_ADMIN'])))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={['/sign-in']}><SignInPage /></MemoryRouter>)
  await submit()
  await waitFor(() => expect(screen.getByText('전역 워크스페이스입니다.')).toBeInTheDocument())
  expect(screen.queryByText('패스워드를 확인해 주세요')).not.toBeInTheDocument()
})
