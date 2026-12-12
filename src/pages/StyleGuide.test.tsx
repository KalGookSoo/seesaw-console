import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'

const fetchMock = vi.fn(async () => new Response(null, { status: 401 }))
beforeEach(() => {
  fetchMock.mockClear()
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

function open(path: string) {
  render(<MemoryRouter initialEntries={[`/style-guide/${path}`]}><App /></MemoryRouter>)
}
/** 공개 헤더의 로그인 확인 말고는 서버를 부르지 않아야 한다. */
function expectNoPreviewRequests() {
  const urls = fetchMock.mock.calls.map((call) => String((call as unknown[])[0]))
  expect(urls.filter((url) => !/\/api\/backoffice\/(me|token\/refresh)$/.test(url))).toEqual([])
}

test('운영 현황 예시는 가상 응답을 쓰고 링크로 이동하지 않는다', async () => {
  open('organisms/dashboard-summary')
  expect(await screen.findByText('128개')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: '계정' }))
  expect(screen.getByText(/‘계정’ 링크를 눌렀습니다/)).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: /대시보드 요약/, level: 2 })).toBeInTheDocument()
  expectNoPreviewRequests()
})

test('콘텐츠 편집 예시는 서버 없이 블록을 추가하고 삭제한다', async () => {
  open('organisms/content-editor')
  await waitFor(() => expect(screen.getAllByRole('button', { name: /블록 선택$/ })).toHaveLength(3))
  fireEvent.click(screen.getByRole('button', { name: '맨 아래에 블록 추가' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: /구분선/ }))
  await waitFor(() => expect(screen.getAllByRole('button', { name: /블록 선택$/, hidden: true })).toHaveLength(4))
  const toolbar = screen.getByRole('toolbar', { name: '선택한 블록', hidden: true })
  fireEvent.click(within(toolbar).getByRole('button', { name: '삭제', hidden: true }))
  fireEvent.click(within(await screen.findByRole('dialog', { name: '블록을 삭제할까요?' })).getByRole('button', { name: '삭제' }))
  await waitFor(() => expect(screen.getAllByRole('button', { name: /블록 선택$/, hidden: true })).toHaveLength(3))
  expectNoPreviewRequests()
})
