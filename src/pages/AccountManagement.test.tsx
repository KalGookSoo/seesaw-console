import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { SessionProvider } from '../auth/session'
import { WorkspacePage } from './WorkspacePage'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, data?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => data })
const admin = { username: 'admin', authorities: ['ROLE_ADMIN'] }
const account = { id: 'id-1', username: 'sample', name: '예시 계정', email: 'sample@example.test', locked: false, expired: false, passwordConfigured: true, credentialsExpiredDate: null, createdDate: '2026-12-01T12:00:00' }
function renderPage() { render(<MemoryRouter initialEntries={['/workspace/accounts']}><SessionProvider><Routes><Route path="/workspace/*" element={<WorkspacePage />} /><Route path="/sign-in" element={<p>Sign in 화면</p>} /></Routes></SessionProvider></MemoryRouter>) }
test('실제 응답을 표에 표시하고 정렬과 검색 조건을 서버에 전달한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValue(response(200, { accounts: [account], page: 0, totalPages: 1, totalElements: 1 }))
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  const table = await screen.findByRole('table', { name: '계정 목록' })
  expect(await within(table).findByText('sample')).toBeInTheDocument()
  expect(within(table).getByText('설정됨')).toBeInTheDocument()
  fireEvent.click(within(table).getByRole('button', { name: '아이디' }))
  expect(await within(table).findByText('sample')).toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url]) => String(url).includes('order=id'))).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: /^필터/ }))
  fireEvent.change(screen.getByLabelText('키워드'), { target: { value: 'sample' } })
  fireEvent.click(screen.getByRole('button', { name: '적용하기' }))
  expect(await within(table).findByText('sample')).toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url]) => String(url).includes('keyword=sample'))).toBe(true)
})
test('조회 권한 오류는 빈 계정 목록이 아니라 오류로 안내한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValue(response(403)))
  renderPage()
  expect(await screen.findByText('계정 목록을 조회할 권한이 없습니다.')).toBeInTheDocument()
  expect(screen.queryByText('등록된 계정이 없습니다.')).not.toBeInTheDocument()
})
test('정상 조회 결과가 비어 있으면 빈 목록을 안내한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValue(response(200, { accounts: [], page: 0, totalPages: 0, totalElements: 0 })))
  renderPage()
  expect(await screen.findByText('등록된 계정이 없습니다.')).toBeInTheDocument()
})
