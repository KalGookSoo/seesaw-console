import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SessionProvider } from '../auth/session'
import { SiteCreateDialog } from './SiteCreateDialog'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, data?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => data })
test('사이트 정보와 노출 기본값을 전달하고 생성된 사이트로 이동한다', async () => {
  const fetchMock = vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'owner', authorities: [] }) : response(200, { id: 'new-site' })))
  const created = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter><SessionProvider><SiteCreateDialog onClose={() => {}} onCreated={created} /></SessionProvider></MemoryRouter>)
  fireEvent.change(screen.getByLabelText(/사이트 이름/), { target: { value: '리뷰' } })
  fireEvent.change(screen.getByLabelText(/도메인/), { target: { value: 'Review.example.com' } })
  fireEvent.click(screen.getByRole('button', { name: '사이트 생성' }))
  await waitFor(() => expect(created).toHaveBeenCalledWith('new-site'))
  const call = fetchMock.mock.calls.find(([url]) => url.endsWith('/api/sites')) as unknown as [string, RequestInit]
  expect(call[1].method).toBe('POST')
  expect((call[1].body as FormData).get('domainName')).toBe('review.example.com')
  expect((call[1].body as FormData).get('searchEngineExposed')).toBe('false')
  expect((call[1].body as FormData).get('imageExposed')).toBe('false')
})
test('잘못된 도메인과 중복 도메인을 안내한다', async () => {
  const fetchMock = vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'owner', authorities: [] }) : response(409)))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter><SessionProvider><SiteCreateDialog onClose={() => {}} onCreated={() => {}} /></SessionProvider></MemoryRouter>)
  fireEvent.change(screen.getByLabelText(/사이트 이름/), { target: { value: '리뷰' } })
  fireEvent.change(screen.getByLabelText(/도메인/), { target: { value: 'https://example.com' } })
  fireEvent.click(screen.getByRole('button', { name: '사이트 생성' }))
  expect(screen.getByLabelText(/도메인/)).toHaveAttribute('aria-invalid', 'true')
  fireEvent.change(screen.getByLabelText(/도메인/), { target: { value: 'example.com' } })
  fireEvent.click(screen.getByRole('button', { name: '사이트 생성' }))
  expect(await screen.findByText('이미 등록된 도메인입니다. 다른 도메인을 입력해 주세요.')).toBeInTheDocument()
})
