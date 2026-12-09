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
