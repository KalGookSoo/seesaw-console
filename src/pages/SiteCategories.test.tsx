import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useParams } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteCategories } from './SiteCategories'

function CategoryPage() { const { categoryId } = useParams(); return <SiteCategories siteId="site-1" siteName="테스트" categoryId={categoryId} /> }

vi.mock('../auth/session', () => ({ useSession: () => ({ setUser: vi.fn() }) }))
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
