import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SessionProvider } from '../auth/session'
import { WorkspacePage } from './WorkspacePage'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, value?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => value })
const admin = { username: 'admin', authorities: ['ROLE_ADMIN'] }
const site1 = { id: 'site-1', name: '첫 사이트', domainName: 'one.test', description: null }
const ticket = { id: 't1', type: 'REPORT', title: '스팸 신고', authorName: '김회원', createdDate: '2026-12-12T10:00:00' }
/** 주소별 응답. 대시보드는 여러 API를 함께 부른다. */
function server(user: unknown, sites: unknown[], overrides: Record<string, unknown> = {}) {
  const fetchMock = vi.fn().mockImplementation(async (url: string) => {
    const path = new URL(url).pathname.replace(/^.*\/api\/backoffice/, '')
    if (path in overrides) return overrides[path]
    if (path === '/me') return response(200, user)
    if (path === '/sites') return response(200, sites)
    if (path === '/accounts' || path === '/members') return response(200, { totalElements: 1234 })
    if (/\/t1$/.test(path)) return response(200, { ticket: { ...ticket, content: '<p>확인해 주세요</p>', replyEmail: 'kim@example.com', files: [] } })
    return response(200, { content: [ticket], page: { totalElements: 1, totalPages: 1 } })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
function renderWorkspace(path = '/workspace') {
  return render(<MemoryRouter initialEntries={[path]}><SessionProvider><Routes><Route path="/workspace/*" element={<WorkspacePage />} /><Route path="/sign-in" element={<p>로그인 화면</p>} /></Routes></SessionProvider></MemoryRouter>)
}
test('최고관리자 대시보드는 별도 레이아웃과 실제 이동 경로를 제공한다', async () => {
  const fetchMock = server(admin, [site1, { ...site1, id: 'site-2' }])
  renderWorkspace()
  expect(await screen.findByRole('heading', { name: '대시보드' })).toBeInTheDocument()
  expect(screen.getByText('운영 현황')).toBeInTheDocument()
  expect(await screen.findByText('2개')).toBeInTheDocument()
  expect(await screen.findByText('1,234개')).toBeInTheDocument()
  expect(await screen.findByText('스팸 신고')).toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/business-inquiries?page=0&size=5'))).toBe(true)
  expect(screen.queryByText('준비 중')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: '사이트 관리' })).toHaveAttribute('href', '/workspace/sites')
  expect(screen.getByRole('link', { name: '계정 관리' })).toHaveAttribute('href', '/workspace/accounts')
  expect(screen.queryByRole('navigation', { name: '주 메뉴' })).not.toBeInTheDocument()
})
test('사이트 관리로 이동하면 API에서 가져온 목록을 표시한다', async () => {
  server(admin, [{ ...site1, name: '테스트 사이트' }])
  renderWorkspace()
  fireEvent.click(await screen.findByRole('link', { name: '사이트 관리' }))
  expect(await screen.findByText('테스트 사이트')).toBeInTheDocument()
})
test('비인증 사용자는 sign-in으로 이동한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(401)))
  renderWorkspace()
  expect(await screen.findByText('로그인 화면')).toBeInTheDocument()
})
test('일반 계정은 전역 계정 관리 화면에 접근하지 못한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(200, { username: 'member', authorities: ['ROLE_MANAGER'] })).mockResolvedValue(response(200, []))
  vi.stubGlobal('fetch', fetchMock)
  renderWorkspace('/workspace/accounts')
  expect(await screen.findByText('사이트를 선택해 주세요')).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: '계정 관리' })).not.toBeInTheDocument()
})
test('사이트 전환과 계정 메뉴를 상단에서 제공한다', async () => {
  server({ username: 'staff', authorities: ['ROLE_STAFF'] }, [site1, { ...site1, id: 'site-2', name: '다른 사이트' }])
  renderWorkspace('/workspace/sites/site-1')
  await screen.findByRole('heading', { name: '첫 사이트' })
  fireEvent.click(screen.getByRole('button', { name: '사이트 전환' }))
  expect(screen.getByRole('link', { name: '다른 사이트' })).toHaveAttribute('href', '/workspace/sites/site-2')
  fireEvent.click(screen.getByRole('button', { name: '계정 메뉴' }))
  expect(screen.getByRole('link', { name: '내 정보' })).toHaveAttribute('href', '/account')
  expect(screen.getByRole('link', { name: '메인페이지' })).toHaveAttribute('href', '/')
  expect(screen.getByRole('button', { name: '로그아웃' })).toBeInTheDocument()
})

test('선택한 사이트의 카테고리 관리 골격을 표시한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string) => Promise.resolve(url.includes('/categories') ? response(200, { categories: [] }) : url.endsWith('/me') ? response(200, admin) : response(200, [{ id: 'site-1', name: '첫 사이트', domainName: 'one.test', description: null }]))))
  renderWorkspace('/workspace/sites/site-1/categories')
  expect(await screen.findByRole('heading', { name: '카테고리 관리' })).toBeInTheDocument()
  expect(screen.getByText('첫 사이트의 카테고리를 목적에 맞게 살펴보고 관리합니다.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '카테고리 추가' })).toBeEnabled()
})

test('사이트 대시보드는 회원 수와 최근 문의를 보여 주고 누르면 그 문의를 연다', async () => {
  server({ username: 'staff', authorities: ['ROLE_STAFF'] }, [site1])
  renderWorkspace('/workspace/sites/site-1')
  expect(await screen.findByText('1,234명')).toBeInTheDocument()
  fireEvent.click(await screen.findByRole('link', { name: /스팸 신고/ }))
  expect(await screen.findByText('확인해 주세요')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'kim@example.com' })).toBeInTheDocument()
})

test('현황 하나를 불러오지 못해도 나머지는 보이고 다시 시도할 수 있다', async () => {
  const overrides: Record<string, unknown> = { '/accounts': response(500) }
  server(admin, [site1], overrides)
  renderWorkspace()
  expect(await screen.findByText('1개')).toBeInTheDocument()
  const retry = await screen.findByRole('button', { name: '계정 다시 불러오기' })
  delete overrides['/accounts']
  fireEvent.click(retry)
  expect(await screen.findByText('1,234개')).toBeInTheDocument()
})
