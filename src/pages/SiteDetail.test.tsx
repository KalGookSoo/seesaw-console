import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteDetail } from './SiteDetail'
import { ToastProvider } from '../components/ToastProvider'

const { mockSetUser } = vi.hoisted(() => ({ mockSetUser: vi.fn() }))
const { mockDelete } = vi.hoisted(() => ({ mockDelete: vi.fn() }))
vi.mock('../auth/session', () => ({ useSession: () => ({ setUser: mockSetUser }), request: (path: string, init?: RequestInit) => init?.method === 'DELETE' ? mockDelete(path) : Promise.resolve(path.startsWith('/members?') ? { ok: true, json: async () => ({ totalElements: 1, members: [{ userId: 'u', name: '회원', email: null, roles: ['ROLE_USER'] }] }) } : { ok: true, json: async () => ({ name: '리뷰 사이트', domainName: 'review.example.com', description: '설명', tags: '#음식 #전자기기, 리뷰', themeColor: '#254b34', backgroundColor: '#faf5ea', profileImage: { id: 'profile-id' }, backgroundImage: { id: 'background-id' }, searchEngineExposed: true, imageExposed: false }) }) }))
afterEach(cleanup)
test('별도 사이트 정보와 관련 회원을 표시한다', async () => {
  render(<ToastProvider><MemoryRouter><SiteDetail siteId="site" /></MemoryRouter></ToastProvider>)
  expect(await screen.findByRole('heading', { name: '리뷰 사이트' })).toBeInTheDocument()
  expect(screen.getByText('#음식')).toHaveClass('badge')
  expect(screen.getByText('#전자기기')).toHaveClass('badge')
  expect(screen.getByText('#리뷰')).toHaveClass('badge')
  fireEvent.mouseDown(screen.getByRole('tab', { name: '디자인 및 공개' }), { button: 0, ctrlKey: false })
  expect(screen.getByAltText('프로필 이미지 미리보기')).toHaveAttribute('src', expect.stringContaining('/api/attachments/profile-id'))
  expect(screen.getByAltText('배경 이미지 미리보기')).toBeInTheDocument()
  expect(screen.getByText('허용')).toHaveClass('badge')
  expect(screen.getByText('#254b34')).toBeInTheDocument()
  fireEvent.mouseDown(screen.getByRole('tab', { name: '연결된 회원' }), { button: 0, ctrlKey: false })
  expect(await screen.findByText('회원')).toBeInTheDocument()
  expect(screen.getByText('전체 1명')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /전체 회원 보기/ })).toHaveAttribute('href', '/workspace/sites/site/members')
})

function renderDetail() {
  render(<ToastProvider><MemoryRouter initialEntries={['/workspace/site-details/site']}><Routes><Route path="/workspace/site-details/:id" element={<SiteDetail siteId="site" />} /><Route path="/workspace/sites" element={<p>사이트 목록 화면</p>} /></Routes></MemoryRouter></ToastProvider>)
}
test('카테고리가 남은 사이트는 삭제하지 않고 카테고리 관리로 안내한다', async () => {
  mockDelete.mockResolvedValueOnce({ ok: false, status: 409 })
  renderDetail()
  fireEvent.click(await screen.findByRole('button', { name: '사이트 삭제' }))
  fireEvent.click(screen.getByRole('button', { name: '삭제 확인' }))
  expect(await screen.findByText(/카테고리를 먼저 삭제해 주세요/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '카테고리 관리로' })).toHaveAttribute('href', '/workspace/sites/site/categories')
  expect(mockDelete).toHaveBeenCalledWith('/sites/site')
})
test('권한·연결 실패를 각각 안내한다', async () => {
  mockDelete.mockResolvedValueOnce({ ok: false, status: 403 }).mockResolvedValueOnce({ ok: false, status: 500 }).mockRejectedValueOnce(new Error('offline'))
  renderDetail()
  fireEvent.click(await screen.findByRole('button', { name: '사이트 삭제' }))
  fireEvent.click(screen.getByRole('button', { name: '삭제 확인' }))
  expect(await screen.findByText('사이트를 삭제할 권한이 없습니다.')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '삭제 확인' }))
  expect(await screen.findByText(/잠시 후 다시 시도해 주세요/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '삭제 확인' }))
  expect(await screen.findByText(/서버에 연결하지 못했습니다/)).toBeInTheDocument()
})
test('삭제에 성공하면 알림 후 사이트 목록으로 이동한다', async () => {
  mockDelete.mockResolvedValueOnce({ ok: true, status: 204 })
  renderDetail()
  fireEvent.click(await screen.findByRole('button', { name: '사이트 삭제' }))
  fireEvent.click(screen.getByRole('button', { name: '삭제 확인' }))
  expect(await screen.findByText('사이트 목록 화면')).toBeInTheDocument()
  expect(screen.getByText('사이트를 삭제했습니다.')).toBeInTheDocument()
})
