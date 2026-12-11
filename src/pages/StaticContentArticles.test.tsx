import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { ToastProvider } from '../components/ToastProvider'
import { collectInlineImages } from '../utils/inlineImages'
import { StaticContentArticles } from './StaticContentArticles'

vi.mock('../auth/session', () => { const setUser = vi.fn(); return { useSession: () => ({ setUser }) } })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const articles = [
  { id: 'a', title: '인사말', content: '<p>안녕하세요</p>', fixedOrder: 1 },
  { id: 'b', title: '오시는 길', content: '<p>대전</p>', fixedOrder: 2 },
]

function renderPage() {
  return render(<MemoryRouter><ToastProvider><StaticContentArticles siteId="site-1" categoryId="page-1" /></ToastProvider></MemoryRouter>)
}

test('카테고리의 게시글을 페이지 순서대로 보여 준다', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ articles }) })
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  const items = await screen.findAllByRole('listitem')
  expect(items.map((item) => within(item).getByText(/인사말|오시는 길/).textContent)).toEqual(['인사말', '오시는 길'])
  expect(fetchMock.mock.calls[0][0]).toContain('/api/backoffice/sites/site-1/categories/page-1/articles')
})

test('순서를 바꾸고 저장하면 전체 순서를 보낸다', async () => {
  const fetchMock = vi.fn().mockImplementation((_url: string, init?: RequestInit) => Promise.resolve(init?.method === 'PUT'
    ? { ok: true, json: async () => ({ articles: [articles[1], articles[0]] }) }
    : { ok: true, json: async () => ({ articles }) }))
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '오시는 길 위로' }))
  expect(screen.getByRole('button', { name: '블록 추가' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: '순서 저장' }))
  expect(await screen.findByText('순서를 저장했습니다.')).toBeInTheDocument()
  const [url, init] = fetchMock.mock.calls.find(([, options]) => options?.method === 'PUT')!
  expect(url).toContain('/articles/order')
  expect(JSON.parse(init.body as string)).toEqual({ articleIds: ['b', 'a'] })
  await waitFor(() => expect(screen.queryByRole('button', { name: '순서 저장' })).not.toBeInTheDocument())
})

test('정적 컨텐츠 카테고리가 아니면 안내한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }))
  renderPage()
  expect(await screen.findByText(/정적 컨텐츠\(페이지\) 유형의 카테고리가 아니거나/)).toBeInTheDocument()
})

test('본문에 남은 blob 이미지만 본문 순서대로 고른다', () => {
  const first = new File(['1'], '1.png', { type: 'image/png' })
  const second = new File(['2'], '2.png', { type: 'image/png' })
  const removed = new File(['3'], '3.png', { type: 'image/png' })
  const images = new Map([['blob:one', first], ['blob:two', second], ['blob:gone', removed]])
  const content = '<p><img src="blob:two"></p><p><img src="/api/attachments/x"></p><img src="blob:one">'
  expect(collectInlineImages(content, images)).toEqual([second, first])
})

test('블록 추가는 편집기를 열고 빈 입력을 막는다', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ articles: [] }) })
  vi.stubGlobal('fetch', fetchMock)
  renderPage()
  expect(await screen.findByText('아직 블록이 없습니다.')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '블록 추가' }))
  const dialog = await screen.findByRole('dialog', { name: '블록 추가' })
  expect(await within(dialog).findByRole('toolbar', { name: '본문 서식' })).toBeInTheDocument()
  fireEvent.click(within(dialog).getByRole('button', { name: '저장' }))
  expect(await within(dialog).findByText('본문을 입력해 주세요.')).toBeInTheDocument()
  expect(fetchMock.mock.calls.every(([, init]) => init?.method !== 'POST')).toBe(true)
})
