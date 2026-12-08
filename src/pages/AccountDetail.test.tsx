import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { SessionProvider } from '../auth/session'
import { WorkspacePage } from './WorkspacePage'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, data?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => data })
const admin = { username: 'admin', authorities: ['ROLE_ADMIN'] }
const account = { id: 'id-1', username: 'sample', name: '홍길동', email: 'sample@example.test', locked: false, lockedDate: null, expired: true, expiredDate: '2026-12-01T00:00:00', passwordConfigured: false, passwordExpired: false, credentialsExpiredDate: null, createdDate: '2026-01-02T12:00:00' }
function renderPage(path = '/workspace/accounts/id-1') { const original = globalThis.fetch; vi.stubGlobal('fetch', vi.fn((input: RequestInfo | URL, init?: RequestInit) => String(input).endsWith('/accounts/id-1/sites') ? Promise.resolve(response(200, [])) : original(input, init))); render(<MemoryRouter initialEntries={[path]}><SessionProvider><Routes><Route path="/workspace/*" element={<WorkspacePage />} /><Route path="/sign-in" element={<p>로그인 화면</p>} /></Routes></SessionProvider></MemoryRouter>) }
test('계정 상세의 상태와 후속 기능 준비 상태를 표시한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValue(response(200, account)))
  renderPage()
  expect(await screen.findByRole('heading', { name: 'sample' })).toBeInTheDocument()
  expect(screen.getByText('계정 만료')).toBeInTheDocument()
  fireEvent.mouseDown(screen.getByRole('tab', { name: '인증 및 보안' }), { button: 0 })
  expect(screen.getByText('패스워드 미설정')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '임시 패스워드 발급' })).toBeInTheDocument()
  fireEvent.mouseDown(screen.getByRole('tab', { name: '연결된 사이트' }), { button: 0 })
  expect(await screen.findByText('연결된 사이트가 없습니다.')).toBeInTheDocument()
})
test('존재하지 않는 계정은 안내하고 목록으로 돌아갈 수 있다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValue(response(404)))
  renderPage()
  expect(await screen.findByText('계정을 찾을 수 없습니다.')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: '목록으로' }))
  expect(await screen.findByRole('heading', { name: '계정 관리' })).toBeInTheDocument()
})
test('일반 관리자는 계정 상세를 요청하지 못한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(200, { username: 'manager', authorities: ['ROLE_MANAGER'] })).mockResolvedValue(response(200, []))
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  expect(await screen.findByText('사이트를 선택해 주세요')).toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/accounts/id-1'))).toBe(false)
})

test('권한 거부와 통신 실패를 구분해 안내한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValue(response(403)))
  renderPage()
  expect(await screen.findByText('계정 상세를 조회할 권한이 없습니다.')).toBeInTheDocument()
  cleanup(); vi.unstubAllGlobals()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockRejectedValue(new Error('network')))
  renderPage()
  expect(await screen.findByText('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.')).toBeInTheDocument()
})

test('발급 확인 후 결과를 표시하고 닫으면 패스워드를 지운다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValueOnce(response(200, account)).mockResolvedValueOnce(response(200, { password: 'temporary-example', expiresAt: '2027-01-07T12:00:00' }))
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  fireEvent.mouseDown(await screen.findByRole('tab', { name: '인증 및 보안' }), { button: 0 })
  fireEvent.click(await screen.findByRole('button', { name: '임시 패스워드 발급' }))
  fireEvent.click(screen.getByRole('button', { name: '발급하기' }))
  expect(await screen.findByDisplayValue('temporary-example')).toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url, options]) => String(url).endsWith('/accounts/id-1/temporary-password') && options?.method === 'POST')).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: '확인' }))
  expect(screen.queryByDisplayValue('temporary-example')).not.toBeInTheDocument()
})

test('대상 계정의 세션 종료를 확인하고 결과를 표시한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValueOnce(response(200, account)).mockResolvedValueOnce(response(204))
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  fireEvent.mouseDown(await screen.findByRole('tab', { name: '인증 및 보안' }), { button: 0 })
  fireEvent.click(await screen.findByRole('button', { name: '세션 강제 종료' }))
  expect(screen.getAllByText(/웹 세션은 유지됩니다/).length).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('button', { name: '세션 종료하기' }))
  expect(await screen.findByText('백오피스 세션을 종료했습니다.')).toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url, options]) => String(url).endsWith('/accounts/id-1/sessions/invalidate') && options?.method === 'POST')).toBe(true)
})

test('자신의 세션을 종료하면 sign-in으로 이동한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValueOnce(response(200, { ...account, username: 'admin' })).mockResolvedValueOnce(response(204)))
  renderPage()
  fireEvent.mouseDown(await screen.findByRole('tab', { name: '인증 및 보안' }), { button: 0 })
  fireEvent.click(await screen.findByRole('button', { name: '세션 강제 종료' }))
  expect(screen.getByText(/현재 사용 중인 세션도 종료/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '세션 종료하기' }))
  expect(await screen.findByText('로그인 화면')).toBeInTheDocument()
})

test('패스워드가 없는 계정은 만료일을 연장할 수 없다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValueOnce(response(200, account)))
  renderPage()
  fireEvent.mouseDown(await screen.findByRole('tab', { name: '인증 및 보안' }), { button: 0 })
  expect(await screen.findByRole('button', { name: '만료일 연장' })).toBeDisabled()
  expect(screen.getByText('먼저 임시 패스워드를 발급해 주세요.')).toBeInTheDocument()
})

test('최고관리자는 계정의 만료일을 연장하고 변경 결과를 확인한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValueOnce(response(200, { ...account, passwordConfigured: true, passwordExpired: true, credentialsExpiredDate: '2020-01-01T00:00:00' })).mockResolvedValueOnce(response(200, { expiresAt: '2027-06-07T12:00:00' }))
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  fireEvent.mouseDown(await screen.findByRole('tab', { name: '인증 및 보안' }), { button: 0 })
  fireEvent.click(await screen.findByRole('button', { name: '만료일 연장' }))
  expect(screen.getByText(/앞당겨질 수 있습니다/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '만료일 변경하기' }))
  expect(await screen.findByText('패스워드 만료일을 변경했습니다.')).toBeInTheDocument()
  expect(screen.getByText('2027-06-07 12:00')).toBeInTheDocument()
})

test('자신의 만료일 연장 후 sign-in으로 이동한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValueOnce(response(200, { ...account, username: 'admin', passwordConfigured: true })).mockResolvedValueOnce(response(200, { expiresAt: '2027-06-07T12:00:00' })))
  renderPage()
  fireEvent.mouseDown(await screen.findByRole('tab', { name: '인증 및 보안' }), { button: 0 })
  fireEvent.click(await screen.findByRole('button', { name: '만료일 연장' }))
  fireEvent.click(screen.getByRole('button', { name: '만료일 변경하기' }))
  expect(await screen.findByText('로그인 화면')).toBeInTheDocument()
})
