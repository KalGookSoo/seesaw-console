import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SessionProvider } from '../auth/session'
import { SiteMembers } from './SiteMembers'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const member = { userId: 'u1', name: '회원', email: 'member@example.test', roles: ['ROLE_USER'] }
const response = (status: number, data?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => data })
function renderPage() { render(<MemoryRouter><SessionProvider><SiteMembers siteId="site1" siteName="테스트 사이트" /></SessionProvider></MemoryRouter>) }
test('STAFF는 회원 목록을 보지만 역할 변경 버튼은 볼 수 없다', async () => {
  const fetchMock = vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'staff', authorities: ['ROLE_STAFF'] }) : response(200, { members: [member], totalElements: 1, totalPages: 1, canManageStaff: false })))
  vi.stubGlobal('fetch', fetchMock); renderPage()
  expect(await screen.findByText('member@example.test')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /역할 관리/ })).not.toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url]) => url.includes('siteId=site1'))).toBe(true)
})
test('서버가 허용한 관리자만 확인 후 스태프를 부여한다', async () => {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'manager', authorities: ['ROLE_MANAGER'] }) : init?.method === 'PUT' ? response(204) : response(200, { members: [member], totalElements: 1, totalPages: 1, canManageStaff: true })))
  vi.stubGlobal('fetch', fetchMock); renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '회원 역할 관리' }))
  expect(screen.getByRole('dialog', { name: '역할 관리' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '스태프 부여하기' }))
  expect(await screen.findByText('스태프 역할을 부여했습니다.')).toBeInTheDocument()
  await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => url.endsWith('/sites/site1/members/u1/staff') && init?.method === 'PUT')).toBe(true))
})
test('빈 목록과 권한 오류를 구분한다', async () => {
  vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'staff', authorities: [] }) : response(200, { members: [], totalElements: 0, totalPages: 0, canManageStaff: false }))))
  renderPage(); expect(await screen.findByText('가입한 회원이 없습니다.')).toBeInTheDocument()
  cleanup(); vi.unstubAllGlobals()
  vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'staff', authorities: [] }) : response(403))))
  renderPage(); expect(await screen.findByText('이 사이트의 회원을 조회할 권한이 없습니다.')).toBeInTheDocument()
})
test('사이트 관리자는 스태프만 변경할 수 있다', async () => {
  vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'manager', authorities: ['ROLE_MANAGER'] }) : response(200, { members: [member], totalElements: 1, totalPages: 1, canManageStaff: true, canManageManager: false }))))
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '회원 역할 관리' }))
  expect(screen.getByRole('radio', { name: /스태프/ })).toBeInTheDocument()
  expect(screen.queryByRole('radio', { name: /관리자.*사이트 설정/ })).not.toBeInTheDocument()
})
