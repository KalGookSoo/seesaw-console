import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteEdit } from './SiteEdit'
const { mockRequest, mockSetUser } = vi.hoisted(() => ({ mockRequest: vi.fn(), mockSetUser: vi.fn() }))
vi.mock('../auth/session', () => ({ useSession: () => ({ setUser: mockSetUser }), request: mockRequest }))
afterEach(() => { cleanup(); vi.resetAllMocks() })
test('기존 분류와 공개 설정을 보존하면서 수정값을 저장한다', async () => {
  mockRequest.mockResolvedValueOnce({ ok: true, json: async () => ({ name: '사이트', domainName: 'site.test', distributionCode: 'code-id', tags: '#리뷰', address: { value: '대전', zipcode: '12345' }, searchEngineExposed: true, imageExposed: false, themeColor: '#254b34', backgroundColor: '#ffffff' }) }).mockResolvedValueOnce({ ok: true })
  render(<MemoryRouter><SiteEdit siteId="site" /></MemoryRouter>)
  fireEvent.change(await screen.findByLabelText(/사이트 이름/), { target: { value: '수정 사이트' } })
  fireEvent.click(screen.getByRole('button', { name: '저장' }))
  await waitFor(() => expect(mockRequest).toHaveBeenCalledTimes(2))
  const body = mockRequest.mock.calls[1][1].body as FormData
  expect(body.get('name')).toBe('수정 사이트')
  expect(body.get('distributionCode')).toBe('code-id')
  expect(body.get('searchEngineExposed')).toBe('true')
  expect(body.get('address.value')).toBe('대전')
  expect(body.has('profileImage')).toBe(false)
})
