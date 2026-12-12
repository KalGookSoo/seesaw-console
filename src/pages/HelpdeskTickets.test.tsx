import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { HelpdeskTickets } from './HelpdeskTickets'

const { request, setUser } = vi.hoisted(() => ({ request: vi.fn(), setUser: vi.fn() }))
vi.mock('../auth/session', () => ({ request, useSession: () => ({ setUser }) }))
afterEach(() => { cleanup(); vi.clearAllMocks() })

const attachmentId = '8f14e45f-ea9d-4b1c-a3a4-12c4b2a9c001'
const ticket = { id: 't1', type: 'REPORT', title: '스팸 신고', authorName: '김회원', createdDate: '2026-12-12T10:00:00' }
const detail = { ...ticket, content: `<p>확인해 주세요</p><img src="/api/attachments/${attachmentId}" alt="화면">`, replyEmail: 'kim@example.com', files: [{ id: 'f1', name: '증거.pdf', size: 2048 }] }

function server() {
  request.mockImplementation(async (url: string) => ({ ok: true, status: 200, json: async () => url.includes('?') ? { content: [ticket], page: { totalElements: 1, totalPages: 1 } } : { ticket: detail } }))
}
const renderPage = (filterable = true) => render(<MemoryRouter><HelpdeskTickets path="/sites/s1/helpdesk-tickets" eyebrow="HELPDESK" title="문의·신고" description="설명" filterable={filterable} /></MemoryRouter>)

test('유형으로 거르고 상세에서 본문·회신 이메일·첨부파일을 보여 준다', async () => {
  server()
  renderPage()
  fireEvent.click(await screen.findByRole('button', { name: '스팸 신고' }))

  expect(await screen.findByRole('link', { name: 'kim@example.com' })).toHaveAttribute('href', 'mailto:kim@example.com')
  expect(screen.getByRole('button', { name: '증거.pdf' })).toBeInTheDocument()
  const image = screen.getByRole('img', { name: '화면' })
  expect(image.getAttribute('src')).toMatch(new RegExp(`/api/backoffice/sites/s1/helpdesk-tickets/t1/attachments/${attachmentId}$`))
  expect(image).toHaveAttribute('crossorigin', 'use-credentials')

  fireEvent.click(screen.getByRole('button', { name: '← 목록' }))
  fireEvent.click(screen.getByRole('radio', { name: '신고' }))
  await waitFor(() => expect(request).toHaveBeenLastCalledWith('/sites/s1/helpdesk-tickets?page=0&size=20&type=REPORT'))
})

test('권한이 없으면 이유를 알린다', async () => {
  request.mockResolvedValue({ ok: false, status: 403 })
  renderPage(false)
  expect(await screen.findByText('문의를 조회할 권한이 없습니다.')).toBeInTheDocument()
  expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
})
