import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SessionProvider } from '../auth/session'
import { SiteCreateDialog } from './SiteCreateDialog'

vi.mock('./Dropdown', () => ({ Dropdown: ({ options, onValueChange, ...props }: { options: { value: string; label: string }[]; onValueChange: (value: string) => void; 'aria-label': string }) => <select aria-label={props['aria-label']} onChange={(event) => onValueChange(event.target.value)}><option value="">선택</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> }))

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }); vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:preview'), revokeObjectURL: vi.fn() })) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const response = (status: number, data?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => data })
function show(fetchMock: ReturnType<typeof vi.fn>, created = vi.fn()) {
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter><SessionProvider><SiteCreateDialog onClose={() => {}} onCreated={created} /></SessionProvider></MemoryRouter>)
  return created
}
const next = () => fireEvent.click(screen.getByRole('button', { name: '다음' }))
test('단계별 값을 유지하고 모든 선택 항목을 전송한다', async () => {
  const fetchMock = vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'owner', authorities: [] }) : url.includes('/api/codes?') ? response(200, { codes: [{ id: 'parent', name: 'group', description: '생활', children: [{ id: 'child', name: 'fitness', description: '운동', children: [] }] }] }) : response(200, { id: 'new-site' })))
  const created = show(fetchMock)
  fireEvent.change(screen.getByLabelText(/사이트 이름/), { target: { value: '리뷰' } })
  fireEvent.change(screen.getByLabelText(/도메인/), { target: { value: 'Review.example.com' } })
  fireEvent.change(await screen.findByLabelText('1단계 분류 코드'), { target: { value: 'parent' } })
  fireEvent.change(screen.getByLabelText('2단계 분류 코드'), { target: { value: 'child' } })
  next()
  fireEvent.change(screen.getByLabelText('주소'), { target: { value: '대전' } })
  fireEvent.change(screen.getByLabelText('우편번호'), { target: { value: '12345' } })
  fireEvent.change(screen.getByLabelText('본문'), { target: { value: '사이트 소개' } })
  fireEvent.click(screen.getByRole('button', { name: '이전' }))
  expect(screen.getByLabelText(/사이트 이름/)).toHaveValue('리뷰')
  next(); expect(screen.getByLabelText('주소')).toHaveValue('대전'); next()
  const image = new File(['image'], 'profile.png', { type: 'image/png' })
  fireEvent.change(screen.getByLabelText(/프로필 이미지/), { target: { files: [image] } })
  expect(screen.getByAltText('프로필 이미지 미리보기')).toHaveAttribute('src', 'blob:preview')
  const background = new File(['image'], 'background.png', { type: 'image/png' })
  fireEvent.change(screen.getByLabelText('배경 이미지'), { target: { files: [background] } })
  expect(screen.getByAltText('배경 이미지 미리보기')).toBeInTheDocument()
  next()
  next(); expect(screen.getByRole('alert')).toHaveTextContent('두 노출 설정')
  const groups = screen.getAllByRole('group')
  fireEvent.click(groups[0].querySelectorAll('input')[0])
  fireEvent.click(groups[1].querySelectorAll('input')[1])
  next(); expect(screen.getByText('profile.png')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '사이트 생성' }))
  await waitFor(() => expect(created).toHaveBeenCalledWith('new-site'))
  const call = fetchMock.mock.calls.find(([url]) => url.endsWith('/api/backoffice/sites')) as unknown as [string, RequestInit]
  const data = call[1].body as FormData
  expect(data.get('domainName')).toBe('review.example.com')
  expect(data.get('distributionCode')).toBe('child')
  expect(data.get('address.value')).toBe('대전')
  expect(data.get('address.zipcode')).toBe('12345')
  expect(data.get('content')).toBe('사이트 소개')
  expect(data.get('profileImage')).toBe(image)
  expect(data.get('searchEngineExposed')).toBe('true')
  expect(data.get('imageExposed')).toBe('false')
})
test('도메인 입력을 검증하고 중복 응답을 안내한다', async () => {
  const fetchMock = vi.fn((url: string) => Promise.resolve(url.endsWith('/me') ? response(200, { username: 'owner', authorities: [] }) : url.includes('/api/codes?') ? response(200, { codes: [] }) : response(409)))
  show(fetchMock)
  fireEvent.change(screen.getByLabelText(/사이트 이름/), { target: { value: '리뷰' } })
  fireEvent.change(screen.getByLabelText(/도메인/), { target: { value: 'https://example.com' } })
  next(); expect(screen.getByLabelText(/도메인/)).toHaveAttribute('aria-invalid', 'true')
  fireEvent.change(screen.getByLabelText(/도메인/), { target: { value: 'example.com' } })
  next(); next(); next()
  for (const group of screen.getAllByRole('group')) fireEvent.click(group.querySelectorAll('input')[1])
  next(); fireEvent.click(screen.getByRole('button', { name: '사이트 생성' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('이미 등록된 도메인')
})
