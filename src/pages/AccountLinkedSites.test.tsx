import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SessionProvider } from '../auth/session'
import { AccountLinkedSites } from './AccountLinkedSites'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, data?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => data })
function renderPage() { render(<MemoryRouter><SessionProvider><AccountLinkedSites accountId="u1" username="member" /></SessionProvider></MemoryRouter>) }
test('실제 사이트별 역할을 표시하고 확인 후 스태프를 부여한다', async () => {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'admin', authorities: ['ROLE_ADMIN'] }) : init?.method === 'PUT' ? response(204) : response(200, [{ id: 's1', name: '첫 사이트', domain: 'one.test', roles: ['ROLE_USER'] }, { id: 's2', name: '두 번째', domain: null, roles: ['ROLE_MANAGER'] }])))
  vi.stubGlobal('fetch', fetchMock); renderPage()
  expect(await screen.findByText('사이트 관리자')).toBeInTheDocument()
  expect(screen.getAllByText('일반 회원')).toHaveLength(1)
  expect(screen.queryByRole('button', { name: '두 번째 역할 관리' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '첫 사이트 역할 관리' }))
  fireEvent.click(screen.getByRole('button', { name: '스태프 부여하기' }))
  expect(await screen.findByText('스태프 역할을 부여했습니다.')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '스태프 역할을 부여했습니다. 알림 닫기' }))
  expect(screen.queryByText('스태프 역할을 부여했습니다.')).not.toBeInTheDocument()
  await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => url.endsWith('/sites/s1/members/u1/staff') && init?.method === 'PUT')).toBe(true))
})
test('권한 오류와 빈 목록을 구분한다', async () => {
  vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'admin', authorities: ['ROLE_ADMIN'] }) : response(403))))
  renderPage(); expect(await screen.findByText('연결된 사이트를 조회할 권한이 없습니다.')).toBeInTheDocument()
})
test('검색 결과가 없을 때 안내하고 검색을 초기화한다', async () => {
  vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'admin', authorities: ['ROLE_ADMIN'] }) : response(200, [{ id: 's1', name: '첫 사이트', domain: 'one.test', roles: ['ROLE_USER'] }]))))
  renderPage()
  expect(await screen.findByText('첫 사이트')).toBeInTheDocument()
  fireEvent.change(screen.getByRole('searchbox', { name: '연결 사이트 검색' }), { target: { value: '없는 사이트' } })
  fireEvent.click(screen.getByRole('button', { name: '검색' }))
  expect(screen.getByText('검색 결과가 없습니다.')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '검색 초기화' }))
  expect(screen.getByText('첫 사이트')).toBeInTheDocument()
  expect(screen.getByRole('searchbox', { name: '연결 사이트 검색' })).toHaveValue('')
})
test('최고관리자는 관리자 역할을 선택해 부여한다', async () => {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'admin', authorities: ['ROLE_ADMIN'] }) : init?.method === 'PUT' ? response(204) : response(200, [{ id: 's1', name: '첫 사이트', domain: null, roles: ['ROLE_USER'] }])))
  vi.stubGlobal('fetch', fetchMock); renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '첫 사이트 역할 관리' }))
  fireEvent.click(screen.getByRole('radio', { name: /관리자.*사이트 설정/ }))
  fireEvent.click(screen.getByRole('button', { name: '관리자 부여하기' }))
  expect(await screen.findByText('관리자 역할을 부여했습니다.')).toBeInTheDocument()
  await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => url.endsWith('/sites/s1/members/u1/manager') && init?.method === 'PUT')).toBe(true))
})
test('마지막 관리자 회수가 거부되면 이유를 안내한다', async () => {
  vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'admin', authorities: ['ROLE_ADMIN'] }) : init?.method === 'DELETE' ? response(409, {}) : response(200, [{ id: 's1', name: '첫 사이트', domain: null, roles: ['ROLE_USER', 'ROLE_MANAGER'] }]))))
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '첫 사이트 역할 관리' }))
  fireEvent.click(screen.getByRole('radio', { name: /관리자.*사이트 설정/ }))
  fireEvent.click(screen.getByRole('button', { name: '관리자 회수하기' }))
  expect(await screen.findByText('마지막 관리자는 회수할 수 없습니다. 다른 관리자를 먼저 지정해 주세요.')).toBeInTheDocument()
})
