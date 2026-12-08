import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteDetail } from './SiteDetail'

const { mockSetUser } = vi.hoisted(() => ({ mockSetUser: vi.fn() }))
vi.mock('../auth/session', () => ({ useSession: () => ({ setUser: mockSetUser }), request: (path: string) => Promise.resolve(path.startsWith('/members?') ? { ok: true, json: async () => ({ totalElements: 1, members: [{ userId: 'u', name: '회원', email: null, roles: ['ROLE_USER'] }] }) } : { ok: true, json: async () => ({ name: '리뷰 사이트', domainName: 'review.example.com', description: '설명', tags: '#음식 #전자기기, 리뷰', themeColor: '#254b34', backgroundColor: '#faf5ea', profileImage: { id: 'profile-id' }, backgroundImage: { id: 'background-id' }, searchEngineExposed: true, imageExposed: false }) }) }))
afterEach(cleanup)
test('별도 사이트 정보와 관련 회원을 표시한다', async () => {
  render(<MemoryRouter><SiteDetail siteId="site" /></MemoryRouter>)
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
