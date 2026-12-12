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

test('역할 관리 예시는 서버를 부르지 않고 결과와 실패 이유를 보여 준다', async () => {
  open('organisms/role-management-dialog')
  fireEvent.click(screen.getByRole('button', { name: '김민서 역할 관리' }))
  fireEvent.click(screen.getByRole('button', { name: '스태프 부여하기' }))
  expect(await screen.findByText('김민서: 스태프 역할을 부여했습니다.')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '이소라 역할 관리' }))
  fireEvent.click(screen.getByRole('radio', { name: /^관리자/ }))
  fireEvent.click(screen.getByRole('button', { name: '관리자 회수하기' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('마지막 관리자는 회수할 수 없습니다')
  expectNoPreviewRequests()
})

test('사이트 생성 예시는 가상 분류 코드로 마지막 단계까지 진행한다', async () => {
  open('organisms/site-create-dialog')
  fireEvent.click(screen.getByRole('button', { name: '사이트 생성 열기' }))
  expect(await screen.findByRole('combobox', { name: '1단계 분류 코드' })).toBeInTheDocument()
  fireEvent.change(screen.getByRole('textbox', { name: /사이트 이름/ }), { target: { value: '예시 사이트' } })
  fireEvent.change(screen.getByRole('textbox', { name: /도메인/ }), { target: { value: 'example.com' } })
  const next = () => fireEvent.click(screen.getByRole('button', { name: '다음' }))
  next(); next(); next()
  screen.getAllByRole('radio', { name: '허용' }).forEach((radio) => fireEvent.click(radio))
  next()
  fireEvent.click(screen.getByRole('button', { name: '사이트 생성' }))
  expect(await screen.findByText(/사이트 생성 예시를 마쳤습니다/)).toBeInTheDocument()
  expectNoPreviewRequests()
})

test('카테고리를 저장하지 못하면 이유를 알리고 입력한 내용을 남긴다', async () => {
  open('organisms/category-edit-form')
  fireEvent.mouseDown(screen.getByRole('tab', { name: '저장 실패' }))
  fireEvent.click(screen.getByRole('button', { name: '변경 사항 저장' }))
  expect(await screen.findByText('카테고리를 저장하지 못했습니다.')).toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: /카테고리 이름/ })).toHaveValue('공지사항')
  expectNoPreviewRequests()
})
