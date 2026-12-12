import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
})

test('홈 화면을 렌더링한다', () => {
  render(<MemoryRouter><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: /우리의 공간을/ })).toBeInTheDocument()
})

test('첫 화면의 문의 링크로 문의 페이지에 들어가 작성한다', async () => {
  vi.stubGlobal('scrollTo', vi.fn())
  render(<MemoryRouter><App /></MemoryRouter>)
  expect(screen.queryByRole('form', { name: '비즈니스 문의' })).not.toBeInTheDocument()
  expect(screen.queryByText(/준비 중/)).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: /비즈니스 문의하기/ }))
  expect(screen.getByRole('heading', { name: '비즈니스 문의', level: 2 })).toBeInTheDocument()
  expect(await screen.findByRole('form', { name: '비즈니스 문의' })).toBeInTheDocument()
})

test('스타일 가이드에서 컴포넌트 상세로 이동할 수 있다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/atoms/button']}><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: '버튼', level: 2 })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '기본 버튼' })).toBeInTheDocument()
})

test('미구현 상세 페이지에 예정 상태를 표시한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/organisms/content-editor']}><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: /콘텐츠 편집/, level: 2 })).toBeInTheDocument()
  expect(screen.getByText('컴포넌트 추가 예정')).toBeInTheDocument()
})

test('상태와 콘텐츠는 별도 페이지로 표시한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/atoms/content']}><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: '텍스트와 콘텐츠', level: 2 })).toBeInTheDocument()
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
})


test('스타일 가이드 상세 페이지에서 계층 경로를 제공한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/molecules/form-field']}><App /></MemoryRouter>)
  const breadcrumb = screen.getByRole('navigation', { name: '스타일 가이드 경로' })
  expect(within(breadcrumb).getByRole('link', { name: '스타일 가이드' })).toHaveAttribute('href', '/style-guide')
  expect(within(breadcrumb).getByRole('link', { name: 'Molecules' })).toHaveAttribute('href', '/style-guide/molecules')
  expect(breadcrumb.querySelector('[aria-current="page"]')).toHaveTextContent('입력 필드')
})

test.each([
  ['/style-guide/templates/list-management', '목록 관리 화면'],
  ['/style-guide/templates/settings-permissions', '설정·권한 관리 화면'],
])('추가 예정 페이지 %s를 탐색할 수 있다', (path, title) => {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: new RegExp(title), level: 2 })).toBeInTheDocument()
  expect(screen.getByText('컴포넌트 추가 예정')).toBeInTheDocument()
})

test('플랫폼 특화 항목만 별도 표식을 제공한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/organisms']}><App /></MemoryRouter>)
  const cards = screen.getAllByRole('link', { name: /패스워드 발급 결과/ }).at(-1)!
  expect(within(cards).getByLabelText('Seesaw 플랫폼 특화')).toBeInTheDocument()
  const common = screen.getAllByRole('link', { name: /데이터 테이블/ }).at(-1)!
  expect(within(common).queryByLabelText('Seesaw 플랫폼 특화')).not.toBeInTheDocument()
})

test('공통 항목 다음에 플랫폼 특화 항목을 표시한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/organisms']}><App /></MemoryRouter>)
  const list = document.querySelector<HTMLElement>('.guide-item-list')!
  const links = within(list).getAllByRole('link')
  const labels = links.map((link) => link.hasAttribute('href') && link.querySelector('[aria-label="Seesaw 플랫폼 특화"]') !== null)
  const firstPlatform = labels.indexOf(true)
  expect(firstPlatform).toBeGreaterThan(0)
  expect(labels.slice(firstPlatform).every(Boolean)).toBe(true)
  const navLinks = [...document.querySelectorAll('.guide-desktop-nav .guide-nav-items a')].filter((link) => link.getAttribute('href')?.startsWith('/style-guide/organisms/'))
  const platformIndex = navLinks.findIndex((link) => link.querySelector('[aria-label="Seesaw 플랫폼 특화"]'))
  expect(navLinks.slice(platformIndex).every((link) => link.querySelector('[aria-label="Seesaw 플랫폼 특화"]'))).toBe(true)
})
