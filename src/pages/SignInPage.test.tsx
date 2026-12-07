import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { SessionProvider } from '../auth/session'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SignInPage } from './SignInPage'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, value?: unknown, recommended = false, expired = false) => ({ ok: status >= 200 && status < 300, status, headers: new Headers({ 'X-Password-Change-Recommended': String(recommended), 'X-Password-Expired': String(expired) }), json: async () => value })
const profile = (authorities: string[] = []) => ({ username: 'test', authorities })
function CurrentPath() { const location = useLocation(); return <span data-testid="location">{location.pathname}</span> }
async function submit() {
  fireEvent.change(await screen.findByPlaceholderText('아이디를 입력하세요'), { target: { value: 'test' } })
  fireEvent.change(screen.getByPlaceholderText('패스워드를 입력하세요'), { target: { value: 'sample' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}
test('만료가 한 달 이내이면 권고하고 건너뛴 뒤 사이트를 선택한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(204, undefined, true)).mockResolvedValueOnce(response(200, profile())).mockResolvedValue(response(200, [{ id: 'site-1', name: '사이트 하나', domainName: 'example.test', description: null }]))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={['/sign-in']}><SessionProvider><SignInPage /><CurrentPath /></SessionProvider></MemoryRouter>)
  await submit()
  expect(await screen.findByText('패스워드를 확인해 주세요')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '다음에 변경하기' }))
  expect(await screen.findByText('사이트 하나')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '사이트 하나 선택' }))
  expect(await screen.findByText('사이트 관리 화면을 준비하고 있습니다.')).toBeInTheDocument()
})
test('한 달보다 오래 남은 최고관리자는 권고 없이 전역 워크스페이스로 진입한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(204)).mockResolvedValueOnce(response(200, profile(['ROLE_ADMIN'])))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={['/sign-in']}><SessionProvider><SignInPage /><CurrentPath /></SessionProvider></MemoryRouter>)
  await submit()
  await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/))
  expect(screen.queryByText('패스워드를 확인해 주세요')).not.toBeInTheDocument()
})

test('워크스페이스에서 최고관리자는 전체 사이트 관리형 목록을 본다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(200, profile(['ROLE_ADMIN']))).mockResolvedValue(response(200, [{ id: 'site-1', name: '전체 사이트', domainName: 'example.test', description: null }]))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={['/workspace']}><SessionProvider><SignInPage /><CurrentPath /></SessionProvider></MemoryRouter>)
  expect(await screen.findByRole('heading', { name: '사이트 관리' })).toBeInTheDocument()
  expect(await screen.findByText('전체 사이트')).toBeInTheDocument()
  expect(screen.getByTestId('location')).toHaveTextContent('/workspace')
})

test('만료된 패스워드로 인증하면 변경 또는 연기를 선택할 수 있다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(204, undefined, true, true)).mockResolvedValueOnce(response(200, profile(['ROLE_ADMIN'])))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={['/sign-in']}><SessionProvider><SignInPage /><CurrentPath /></SessionProvider></MemoryRouter>)
  await submit()
  expect(await screen.findByText(/패스워드가 만료되었습니다/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '변경하기' }))
  expect(screen.getByRole('form', { name: '패스워드 변경' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '취소' }))
  fireEvent.click(screen.getByRole('button', { name: '다음에 변경하기' }))
  await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/))
})
