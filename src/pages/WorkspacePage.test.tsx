import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SessionProvider } from '../auth/session'
import { WorkspacePage } from './WorkspacePage'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, value?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => value })
const admin = { username: 'admin', authorities: ['ROLE_ADMIN'] }
function renderWorkspace(path = '/workspace') {
  return render(<MemoryRouter initialEntries={[path]}><SessionProvider><Routes><Route path="/workspace/*" element={<WorkspacePage />} /><Route path="/sign-in" element={<p>로그인 화면</p>} /></Routes></SessionProvider></MemoryRouter>)
}
test('최고관리자 대시보드는 별도 레이아웃과 실제 이동 경로를 제공한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(200, admin)))
  renderWorkspace()
  expect(await screen.findByRole('heading', { name: '대시보드' })).toBeInTheDocument()
  expect(screen.getByText('운영 현황')).toBeInTheDocument()
  expect(screen.getByText('준비 중')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '사이트 관리' })).toHaveAttribute('href', '/workspace/sites')
  expect(screen.getByRole('link', { name: '계정 관리' })).toHaveAttribute('href', '/workspace/accounts')
  expect(screen.queryByRole('navigation', { name: '주 메뉴' })).not.toBeInTheDocument()
})
test('사이트 관리로 이동하면 API에서 가져온 목록을 표시한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(response(200, admin)).mockResolvedValue(response(200, [{ id: 'site-1', name: '테스트 사이트', domainName: 'example.test', description: null }]))
  vi.stubGlobal('fetch', fetchMock)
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
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response(200, { username: 'staff', authorities: ['ROLE_STAFF'] })).mockResolvedValue(response(200, [{ id: 'site-1', name: '첫 사이트', domainName: 'one.test', description: null }, { id: 'site-2', name: '다른 사이트', domainName: 'two.test', description: null }])))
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
  vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string) => Promise.resolve(url.includes('/categories/by-site-id/') ? response(200, { categories: [] }) : url.endsWith('/me') ? response(200, admin) : response(200, [{ id: 'site-1', name: '첫 사이트', domainName: 'one.test', description: null }]))))
  renderWorkspace('/workspace/sites/site-1/categories')
  expect(await screen.findByRole('heading', { name: '카테고리 관리' })).toBeInTheDocument()
  expect(screen.getByText('첫 사이트의 카테고리를 목적에 맞게 살펴보고 관리합니다.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '카테고리 추가' })).toBeDisabled()
  expect(screen.getByText(/현재 노출된 카테고리만 표시됩니다/)).toBeInTheDocument()
})
