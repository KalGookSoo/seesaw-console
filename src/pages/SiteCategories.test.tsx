import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useParams } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteCategories } from './SiteCategories'

function CategoryPage() { const { categoryId } = useParams(); return <SiteCategories siteId="site-1" siteName="테스트" categoryId={categoryId} /> }

vi.mock('../auth/session', () => { const setUser = vi.fn(); return { useSession: () => ({ setUser }) } })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('선택한 사이트의 카테고리를 계층으로 표시한다', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ categories: [{ id: 'parent', name: '소식', type: 'NONE', parentId: null, exposed: true, siteExposed: true, sequence: 0, siteExposedOrder: 0, description: null, url: '#', children: [{ id: 'child', name: '공지', type: 'BOARD', parentId: 'parent', exposed: true, siteExposed: true, sequence: 0, siteExposedOrder: 0, description: null, url: '#', children: [] }] }] }) })
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={["/workspace/sites/site-1/categories"]}><Routes><Route path="/workspace/sites/site-1/categories" element={<CategoryPage />} /><Route path="/workspace/sites/site-1/categories/:categoryId" element={<CategoryPage />} /></Routes></MemoryRouter>)
  const tree = await screen.findByRole('region', { name: '카테고리 목록' })
  expect(within(tree).getByRole('button', { name: /공지/ })).toBeInTheDocument()
  expect(fetchMock.mock.calls[0][0]).toContain('/api/backoffice/sites/site-1/categories')
  expect(screen.queryByText('사이트 메인 미리보기', { selector: 'h3' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /공지/ }))
  expect(await screen.findByRole('textbox', { name: /카테고리 이름/ })).toHaveValue('공지')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: '목록으로' }))
  await screen.findByRole('region', { name: '카테고리 목록' })
  fireEvent.mouseDown(screen.getByRole('tab', { name: '사이트 메인 미리보기' }), { button: 0 })
  expect(screen.getAllByText('공지')).toHaveLength(2)
})

test('조회 실패 시 재시도 안내를 표시한다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }))
  render(<MemoryRouter><SiteCategories siteId="site-1" siteName="테스트" /></MemoryRouter>)
  expect(await screen.findByText('카테고리를 조회할 권한이 없습니다.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument()
})

test('기본 정보를 저장하고 응답을 화면에 반영한다', async () => {
  const category = { id: 'child', name: '공지', type: 'BOARD', parentId: null, exposed: true, siteExposed: false, sequence: 0, siteExposedOrder: 0, description: null, url: '#', children: [] }
  const fetchMock = vi.fn().mockImplementation((_url: string, options: RequestInit) => Promise.resolve(options.method === 'PUT' ? { ok: true, json: async () => ({ category: { ...category, name: '새 공지', exposed: false } }) } : { ok: true, json: async () => ({ categories: [category] }) }))
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter><SiteCategories siteId="site-1" siteName="테스트" categoryId="child" /></MemoryRouter>)
  const name = await screen.findByRole('textbox', { name: /카테고리 이름/ })
  fireEvent.change(name, { target: { value: '새 공지' } })
  fireEvent.click(screen.getByRole('switch', { name: '카테고리 노출' }))
  fireEvent.click(screen.getByRole('button', { name: '변경 사항 저장' }))
  expect(await screen.findByText('카테고리 정보를 저장했습니다.')).toBeInTheDocument()
  await waitFor(() => expect(screen.getByRole('heading', { name: '새 공지' })).toBeInTheDocument())
  const [url, options] = fetchMock.mock.calls.find(([, init]) => init.method === 'PUT')!
  expect(url).toContain('/api/backoffice/sites/site-1/categories/child')
  expect(JSON.parse(options.body as string)).toMatchObject({ name: '새 공지', exposed: false })
  expect(JSON.parse(options.body as string)).not.toHaveProperty('parentId')
})

test('저장 권한 오류를 안내하고 입력값을 유지한다', async () => {
  const category = { id: 'child', name: '공지', type: 'BOARD', parentId: null, exposed: true, siteExposed: false, sequence: 0, siteExposedOrder: 0, description: null, url: '#', children: [] }
  vi.stubGlobal('fetch', vi.fn().mockImplementation((_url: string, options: RequestInit) => Promise.resolve(options.method === 'PUT' ? { ok: false, status: 403 } : { ok: true, json: async () => ({ categories: [category] }) })))
  render(<MemoryRouter><SiteCategories siteId="site-1" siteName="테스트" categoryId="child" /></MemoryRouter>)
  const name = await screen.findByRole('textbox', { name: /카테고리 이름/ })
  fireEvent.change(name, { target: { value: '변경 중' } })
  fireEvent.click(screen.getByRole('button', { name: '변경 사항 저장' }))
  expect(await screen.findByText('카테고리를 수정할 권한이 없습니다.')).toBeInTheDocument()
  expect(name).toHaveValue('변경 중')
})

test('새 카테고리를 생성하고 상세 페이지로 이동한다', async () => {
  const created = { id: 'created', name: '새 게시판', type: 'BOARD', parentId: null, exposed: true, siteExposed: false, sequence: 0, siteExposedOrder: 0, description: null, url: '#', children: [] }
  let saved = false
  const fetchMock = vi.fn().mockImplementation((_url: string, options: RequestInit) => {
    if (options.method === 'POST') { saved = true; return Promise.resolve({ ok: true, json: async () => ({ category: created }) }) }
    return Promise.resolve({ ok: true, json: async () => ({ categories: saved ? [created] : [] }) })
  })
  vi.stubGlobal('fetch', fetchMock)
  render(<MemoryRouter initialEntries={["/workspace/sites/site-1/categories/new"]}><Routes><Route path="/workspace/sites/site-1/categories/:categoryId" element={<CategoryPage />} /></Routes></MemoryRouter>)
  fireEvent.change(await screen.findByRole('textbox', { name: /카테고리 이름/ }), { target: { value: '새 게시판' } })
  fireEvent.click(screen.getByRole('button', { name: '카테고리 추가' }))
  expect(await screen.findByRole('heading', { name: '새 게시판' })).toBeInTheDocument()
  const [url, options] = fetchMock.mock.calls.find(([, init]) => init.method === 'POST')!
  expect(url).toContain('/api/backoffice/sites/site-1/categories')
  expect(JSON.parse(options.body as string)).toMatchObject({ name: '새 게시판', parentId: null })
})

const accessCategory = { id: 'child', name: '공지', type: 'BOARD', parentId: null, exposed: true, siteExposed: false, sequence: 0, siteExposedOrder: 0, description: null, url: '#', children: [] }
function accessFetch(put: (body: unknown) => object, get: object = { ok: true, json: async () => ({ userRead: false, userCreate: true, anonymousRead: false }) }) {
  return vi.fn().mockImplementation((url: string, options: RequestInit) => {
    if (url.endsWith('/access-settings')) return Promise.resolve(options.method === 'PUT' ? put(JSON.parse(options.body as string)) : get)
    return Promise.resolve({ ok: true, json: async () => ({ categories: [accessCategory] }) })
  })
}
async function openAccessTab() {
  render(<MemoryRouter><SiteCategories siteId="site-1" siteName="테스트" categoryId="child" /></MemoryRouter>)
  await screen.findByRole('textbox', { name: /카테고리 이름/ })
  fireEvent.mouseDown(screen.getByRole('tab', { name: '접근 권한' }), { button: 0 })
}

test('접근 권한을 조회하고 비로그인 읽기를 켜면 회원 읽기와 함께 저장한다', async () => {
  const fetchMock = accessFetch((body) => ({ ok: true, json: async () => body }))
  vi.stubGlobal('fetch', fetchMock)
  await openAccessTab()
  const member = await screen.findByRole('switch', { name: '다른 회원의 글 읽기' })
  expect(member).not.toBeChecked()
  expect(screen.getByRole('switch', { name: '새 글 작성' })).toBeChecked()
  expect(screen.queryByText(/미리보기이며 저장되지 않습니다/)).not.toBeInTheDocument()
  expect(screen.queryByText(/콘텐츠 접근 정책이 운영에 적용된 후부터/)).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('switch', { name: '공개 글 읽기' }))
  expect(member).toBeChecked()
  fireEvent.click(screen.getByRole('button', { name: '변경 사항 저장' }))
  expect(await screen.findByText('접근 권한을 저장했습니다.', { selector: '.permission-feedback' })).toBeInTheDocument()
  const [url, options] = fetchMock.mock.calls.find(([, init]) => init.method === 'PUT')!
  expect(url).toContain('/api/backoffice/sites/site-1/categories/child/access-settings')
  expect(JSON.parse(options.body as string)).toEqual({ userRead: true, userCreate: true, anonymousRead: true })
  await waitFor(() => expect(screen.getByRole('button', { name: '변경 사항 저장' })).toBeDisabled())
})

test('회원 읽기만 허용하고 작성을 끄는 조합을 저장한다', async () => {
  const fetchMock = accessFetch((body) => ({ ok: true, json: async () => body }))
  vi.stubGlobal('fetch', fetchMock)
  await openAccessTab()
  fireEvent.click(await screen.findByRole('switch', { name: '다른 회원의 글 읽기' }))
  fireEvent.click(screen.getByRole('switch', { name: '새 글 작성' }))
  expect(screen.getByText('회원이 글을 읽을 수 있습니다')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '변경 사항 저장' }))
  await screen.findByText('접근 권한을 저장했습니다.', { selector: '.permission-feedback' })
  const [, options] = fetchMock.mock.calls.find(([, init]) => init.method === 'PUT')!
  expect(JSON.parse(options.body as string)).toEqual({ userRead: true, userCreate: false, anonymousRead: false })
})

test('서버가 권한 조합을 거부하면 원인을 안내하고 선택을 유지한다', async () => {
  vi.stubGlobal('fetch', accessFetch(() => ({ ok: false, status: 422 })))
  await openAccessTab()
  const write = await screen.findByRole('switch', { name: '새 글 작성' })
  fireEvent.click(write)
  fireEvent.click(screen.getByRole('button', { name: '변경 사항 저장' }))
  expect(await screen.findByText(/권한 조합을 확인해 주세요/, { selector: '.permission-feedback' })).toBeInTheDocument()
  expect(write).not.toBeChecked()
  expect(screen.getByRole('button', { name: '변경 사항 저장' })).toBeEnabled()
})

test('접근 권한 저장 권한이 없으면 안내한다', async () => {
  vi.stubGlobal('fetch', accessFetch(() => ({ ok: false, status: 403 })))
  await openAccessTab()
  fireEvent.click(await screen.findByRole('switch', { name: '새 글 작성' }))
  fireEvent.click(screen.getByRole('button', { name: '변경 사항 저장' }))
  expect(await screen.findByText('접근 권한을 변경할 권한이 없습니다.', { selector: '.permission-feedback' })).toBeInTheDocument()
})

test('접근 권한 조회 실패 시 재시도할 수 있다', async () => {
  let fail = true
  const fetchMock = vi.fn().mockImplementation((url: string) => {
    if (url.endsWith('/access-settings')) return Promise.resolve(fail ? { ok: false, status: 500 } : { ok: true, json: async () => ({ userRead: true, userCreate: false, anonymousRead: false }) })
    return Promise.resolve({ ok: true, json: async () => ({ categories: [accessCategory] }) })
  })
  vi.stubGlobal('fetch', fetchMock)
  await openAccessTab()
  expect(await screen.findByText('접근 권한을 불러오지 못했습니다.')).toBeInTheDocument()
  fail = false
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
  expect(await screen.findByRole('switch', { name: '다른 회원의 글 읽기' })).toBeChecked()
})

test('운영진만 읽는 권한인데 카테고리가 노출 중이면 저장된 값 기준으로 노출 조정을 권고한다', async () => {
  vi.stubGlobal('fetch', accessFetch((body) => ({ ok: true, json: async () => body })))
  await openAccessTab()
  expect(await screen.findByText('카테고리 노출을 확인해 주세요')).toBeInTheDocument()
  expect(screen.getByText(/카테고리 노출을 끄는 것을 권장합니다/)).toHaveTextContent('회원은 새 글을 작성하고 본인 글만 볼 수 있습니다.')
  fireEvent.click(screen.getByRole('switch', { name: '다른 회원의 글 읽기' }))
  expect(screen.getByText('카테고리 노출을 확인해 주세요')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '변경 사항 저장' }))
  await screen.findByText('접근 권한을 저장했습니다.', { selector: '.permission-feedback' })
  expect(screen.queryByText('카테고리 노출을 확인해 주세요')).not.toBeInTheDocument()
})

test('카테고리가 비노출이면 노출 조정 권고를 표시하지 않는다', async () => {
  const hidden = { ...accessCategory, exposed: false }
  vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string) => Promise.resolve(url.endsWith('/access-settings') ? { ok: true, json: async () => ({ userRead: false, userCreate: false, anonymousRead: false }) } : { ok: true, json: async () => ({ categories: [hidden] }) })))
  await openAccessTab()
  await screen.findByRole('switch', { name: '다른 회원의 글 읽기' })
  expect(screen.queryByText('카테고리 노출을 확인해 주세요')).not.toBeInTheDocument()
})
