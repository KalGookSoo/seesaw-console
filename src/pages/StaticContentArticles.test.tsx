import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { ToastProvider } from '../components/ToastProvider'
import { collectInlineImages } from '../utils/inlineImages'
import { StaticContentArticles } from './StaticContentArticles'

vi.mock('../auth/session', () => { const setUser = vi.fn(); return { useSession: () => ({ setUser }) } })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const divider = '<div class="ss-block ss-divider" data-block="divider" data-style="solid" data-size="m"><hr></div>'
const articles = [
  { id: 'a', title: '인사말', content: '<p>안녕하세요</p>', fixedOrder: 1 },
  { id: 'b', title: '구분', content: divider, fixedOrder: 2 },
]

type Call = [string, RequestInit | undefined]
function server(list = articles) {
  let current = [...list]
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    if (method === 'PUT') {
      const ids = (JSON.parse(init!.body as string) as { articleIds: string[] }).articleIds
      current = ids.map((id) => current.find((article) => article.id === id)!)
      return Promise.resolve({ ok: true, json: async () => ({ articles: current }) })
    }
    if (method === 'POST' && url.endsWith('/articles')) {
      const body = init!.body as FormData
      const created = { id: 'new', title: String(body.get('title')), content: String(body.get('content')), fixedOrder: current.length + 1 }
      current = [...current, created]
      return Promise.resolve({ ok: true, json: async () => ({ article: created }) })
    }
    if (method === 'POST') return Promise.resolve({ ok: true, json: async () => ({}) })
    return Promise.resolve({ ok: true, json: async () => ({ articles: current }) })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderPage() {
  return render(<MemoryRouter><ToastProvider><StaticContentArticles siteId="site-1" categoryId="page-1" pages={[{ id: 'c1', name: '공지' }]} /></ToastProvider></MemoryRouter>)
}

test('블록을 페이지 순서대로 미리보기로 보여 준다', async () => {
  const fetchMock = server()
  renderPage()
  const labels = await screen.findAllByRole('button', { name: /블록 선택$/ })
  expect(labels.map((label) => label.textContent)).toEqual(['01 · 글 · 인사말', '02 · 구분선 · 구분'])
  expect(screen.getByText('안녕하세요')).toBeInTheDocument()
  expect(fetchMock.mock.calls[0][0]).toContain('/api/backoffice/sites/site-1/categories/page-1/articles')
})

test('선택한 블록을 아래로 옮기면 바로 전체 순서를 저장한다', async () => {
  const fetchMock = server()
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '인사말 블록 선택' }))
  const toolbar = screen.getByRole('toolbar', { name: '선택한 블록' })
  fireEvent.click(within(toolbar).getByRole('button', { name: '아래로' }))
  await waitFor(() => expect((fetchMock.mock.calls as Call[]).some(([, init]) => init?.method === 'PUT')).toBe(true))
  const [url, init] = (fetchMock.mock.calls as Call[]).find(([, options]) => options?.method === 'PUT')!
  expect(url).toContain('/articles/order')
  expect(JSON.parse(init!.body as string)).toEqual({ articleIds: ['b', 'a'] })
  await waitFor(() => expect(screen.getAllByRole('button', { name: /블록 선택$/ })[0]).toHaveTextContent('구분'))
})

test('맨 아래 블록 추가 메뉴에서 고르면 기본 내용으로 만들고 속성 패널을 연다', async () => {
  const fetchMock = server()
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '맨 아래에 블록 추가' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: /네모 버튼/ }))
  expect(await screen.findByText('네모 버튼 블록을 추가했습니다.')).toBeInTheDocument()
  const [, init] = (fetchMock.mock.calls as Call[]).find(([url, options]) => options?.method === 'POST' && url.endsWith('/articles'))!
  const body = init!.body as FormData
  expect(body.get('type')).toBe('BUTTON_GROUP')
  expect(body.get('title')).toBe('네모 버튼 1')
  expect(String(body.get('content'))).toContain('data-block="buttons"')
  expect(await screen.findByRole('heading', { name: '네모 버튼 속성' })).toBeInTheDocument()
})

test('블록 사이의 + 로 추가하면 그 자리에 넣고 순서도 저장한다', async () => {
  const fetchMock = server()
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '2번째 블록 위에 추가' }))
  fireEvent.change(await screen.findByRole('searchbox', { name: '블록 검색' }), { target: { value: '지도' } })
  expect(screen.getAllByRole('menuitem')).toHaveLength(1)
  fireEvent.click(screen.getByRole('menuitem', { name: /지도/ }))
  await waitFor(() => expect((fetchMock.mock.calls as Call[]).some(([, init]) => init?.method === 'PUT')).toBe(true), { timeout: 5000 })
  const [, init] = (fetchMock.mock.calls as Call[]).find(([, options]) => options?.method === 'PUT')!
  expect(JSON.parse(init!.body as string)).toEqual({ articleIds: ['a', 'new', 'b'] })
})

test('속성을 바꾸고 저장하면 블록 HTML과 유형을 보낸다', async () => {
  const fetchMock = server()
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '구분 블록 선택' }))
  const panel = await screen.findByRole('dialog', { name: '구분선 속성' })
  const save = within(panel).getByRole('button', { name: '저장' })
  expect(save).toBeDisabled()
  fireEvent.click(within(panel).getByRole('radio', { name: '점선' }))
  expect(screen.getByRole('button', { name: '구분 블록 선택' })).toHaveTextContent('(저장 안 됨)')
  fireEvent.click(save)
  expect(await screen.findByText('블록을 저장했습니다.')).toBeInTheDocument()
  const [url, init] = (fetchMock.mock.calls as Call[]).find(([target, options]) => options?.method === 'POST' && target.endsWith('/articles/b'))!
  expect(url).toContain('/articles/b')
  const body = init!.body as FormData
  expect(body.get('type')).toBe('HTML')
  expect(String(body.get('content'))).toContain('data-style="dashed"')
})

test('저장하지 않은 변경이 있으면 다른 블록으로 옮기지 않는다', async () => {
  server()
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '구분 블록 선택' }))
  fireEvent.click(screen.getByRole('radio', { name: '여백' }))
  fireEvent.click(screen.getByRole('button', { name: '인사말 블록 선택' }))
  expect(await screen.findByText('저장하지 않은 변경이 있습니다.')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '구분선 속성' })).toBeInTheDocument()
})

test('글 블록은 캔버스에서 위지윅 편집기로 고친다', async () => {
  server()
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '인사말 블록 선택' }))
  const toolbar = await screen.findByRole('toolbar', { name: '본문 서식' })
  for (const name of ['굵게', '링크', '체크 목록', '표 넣기', '이미지 넣기', '코드 블록']) expect(within(toolbar).getByRole('button', { name })).toBeInTheDocument()
  expect(within(toolbar).getByRole('combobox', { name: '문단 형식' })).toBeInTheDocument()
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

test('제목이 없는(null) 예전 블록을 골라도 화면이 사라지지 않는다', async () => {
  server([{ id: 'old', title: null as unknown as string, content: divider, fixedOrder: 1 }])
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: /블록 선택$/ }))
  expect(await screen.findByText('0/30자')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /블록 선택$/ })).toHaveTextContent('01 · 구분선 ·')
})
