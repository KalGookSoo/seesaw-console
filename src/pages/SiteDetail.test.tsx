import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteDetail } from './SiteDetail'

const { mockSetUser } = vi.hoisted(() => ({ mockSetUser: vi.fn() }))
vi.mock('../auth/session', () => ({ useSession: () => ({ setUser: mockSetUser }), request: (path: string) => Promise.resolve(path.startsWith('/members?') ? { ok: true, json: async () => ({ totalElements: 1, members: [{ userId: 'u', name: '회원', email: null, roles: ['ROLE_USER'] }] }) } : { ok: true, json: async () => ({ name: '리뷰 사이트', domainName: 'review.example.com', description: '설명', searchEngineExposed: true, imageExposed: false }) }) }))
afterEach(cleanup)
test('별도 사이트 정보와 관련 회원을 표시한다', async () => {
  render(<MemoryRouter><SiteDetail siteId="site" /></MemoryRouter>)
  expect(await screen.findByRole('heading', { name: '리뷰 사이트' })).toBeInTheDocument()
  fireEvent.mouseDown(screen.getByRole('tab', { name: '연결된 회원' }), { button: 0, ctrlKey: false })
  expect(await screen.findByText('회원')).toBeInTheDocument()
  expect(screen.getByText('전체 1명')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /전체 회원 보기/ })).toHaveAttribute('href', '/workspace/sites/site/members')
})
