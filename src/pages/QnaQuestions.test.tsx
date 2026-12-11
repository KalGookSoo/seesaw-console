import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { ToastProvider } from '../components/ToastProvider'
import { QnaQuestions } from './QnaQuestions'

vi.mock('../auth/session', () => { const setUser = vi.fn(); return { useSession: () => ({ setUser }) } })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const questions = [
  { id: 'q1', title: '주차 되나요?', createdBy: 'kim', createdDate: '2026-12-10T10:00:00', answered: false, replyCount: 0, lastAnsweredDate: null },
  { id: 'q2', title: '영업시간 문의', createdBy: 'lee', createdDate: '2026-12-09T10:00:00', answered: true, replyCount: 1, lastAnsweredDate: '2026-12-09T12:00:00' },
]
const detail = { id: 'q2', title: '영업시간 문의', content: '<p>몇 시까지 하나요?</p>', createdBy: 'lee', createdDate: '2026-12-09T10:00:00', answered: true,
  replies: [{ id: 'r1', content: '밤 10시까지입니다.', createdBy: 'admin', createdDate: '2026-12-09T12:00:00', operator: true }] }

function server() {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    if (method === 'POST') return Promise.resolve({ ok: true, json: async () => ({ answer: { id: 'r2' } }) })
    if (method === 'DELETE') return Promise.resolve({ ok: true, status: 204, json: async () => ({}) })
    if (url.endsWith('/questions')) return Promise.resolve({ ok: true, json: async () => ({ questions }) })
    return Promise.resolve({ ok: true, json: async () => ({ question: detail }) })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const renderPage = () => render(<MemoryRouter><ToastProvider><QnaQuestions siteId="site-1" categoryId="qna-1" /></ToastProvider></MemoryRouter>)

test('답변 대기 문의를 기본으로 보여 주고 상태별 개수를 표시한다', async () => {
  const fetchMock = server()
  renderPage()
  expect(await screen.findByText('주차 되나요?')).toBeInTheDocument()
  expect(screen.queryByText('영업시간 문의')).not.toBeInTheDocument()
  expect(fetchMock.mock.calls[0][0]).toContain('/api/backoffice/sites/site-1/categories/qna-1/questions')
  expect(screen.getByRole('radio', { name: '답변 대기 1' })).toHaveAttribute('aria-checked', 'true')
  fireEvent.click(screen.getByRole('radio', { name: '전체 2' }))
  expect(screen.getByText('영업시간 문의')).toBeInTheDocument()
})

test('문의를 열어 답변을 JSON으로 등록한다', async () => {
  const fetchMock = server()
  renderPage()
  fireEvent.click(await screen.findByRole('radio', { name: '답변 완료 1' }))
  fireEvent.click(screen.getByRole('button', { name: /영업시간 문의/ }))
  expect(await screen.findByText('몇 시까지 하나요?')).toBeInTheDocument()
  expect(screen.getByText('운영진 답변')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '답변 등록' }))
  expect(await screen.findByText('답변을 입력해 주세요.')).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('답변 작성'), { target: { value: '  주말은 9시까지입니다. ' } })
  fireEvent.click(screen.getByRole('button', { name: '답변 등록' }))
  await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(true))
  const [url, init] = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')!
  expect(url).toMatch(/\/questions\/q2\/answers$/)
  expect(JSON.parse(init!.body as string)).toEqual({ content: '주말은 9시까지입니다.' })
})

test('댓글은 확인 후 삭제한다', async () => {
  const fetchMock = server()
  renderPage()
  fireEvent.click(await screen.findByRole('radio', { name: '전체 2' }))
  fireEvent.click(screen.getByRole('button', { name: /영업시간 문의/ }))
  await screen.findByText('밤 10시까지입니다.')
  fireEvent.click(screen.getByRole('button', { name: '삭제' }))
  const dialog = await screen.findByRole('dialog')
  fireEvent.click(within(dialog).getByRole('button', { name: '삭제' }))
  await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => init?.method === 'DELETE' && url.endsWith('/questions/q2/answers/r1'))).toBe(true))
})
