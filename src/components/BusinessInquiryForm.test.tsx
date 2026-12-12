import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { BusinessInquiryForm } from './BusinessInquiryForm'

vi.mock('../staticContent/RichTextEditor', () => ({
  RichTextEditor: ({ label, onChange, onImageAdd, onVideoAdd }: { label: string; onChange: (html: string) => void; onImageAdd: (url: string, file: File) => void; onVideoAdd: (url: string, file: File) => void }) => <button type="button" aria-label={label} onClick={() => {
    onImageAdd('blob:image', new File(['i'], 'a.png', { type: 'image/png' }))
    onImageAdd('blob:removed', new File(['x'], 'removed.png', { type: 'image/png' }))
    onVideoAdd('blob:video', new File(['v'], 'a.mp4', { type: 'video/mp4' }))
    onChange('<p>견적 문의</p><img src="blob:image"><video src="blob:video"></video>')
  }} />,
}))
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

async function fill() {
  fireEvent.change(screen.getByLabelText(/이름 또는 회사명/), { target: { value: '홍길동' } })
  fireEvent.change(screen.getByLabelText(/이메일/), { target: { value: 'hong@example.com' } })
  fireEvent.change(screen.getByLabelText(/제목/), { target: { value: '제작 문의' } })
  fireEvent.click(await screen.findByRole('button', { name: '내용' }))
}

test('본문에 남은 이미지·동영상과 첨부파일을 함께 보낸다', async () => {
  const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<unknown>>().mockResolvedValue({ ok: true, status: 201 })
  vi.stubGlobal('fetch', fetchMock)
  render(<BusinessInquiryForm />)
  await fill()
  fireEvent.change(screen.getByLabelText('첨부파일'), { target: { files: [new File(['f'], '기획서.pdf', { type: 'application/pdf' })] } })
  fireEvent.click(screen.getByRole('button', { name: '문의 보내기' }))

  expect(await screen.findByText('문의를 접수했습니다')).toBeInTheDocument()
  expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/business-inquiries$/)
  const body = fetchMock.mock.calls[0][1].body as FormData
  expect(body.get('email')).toBe('hong@example.com')
  expect(body.getAll('inlineImages').map((file) => (file as File).name)).toEqual(['a.png'])
  expect(body.getAll('inlineVideos').map((file) => (file as File).name)).toEqual(['a.mp4'])
  expect(body.getAll('multipartFiles').map((file) => (file as File).name)).toEqual(['기획서.pdf'])
})

test('필수 항목이 비었거나 파일이 5개를 넘으면 보내지 않는다', async () => {
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  render(<BusinessInquiryForm />)
  fireEvent.click(screen.getByRole('button', { name: '문의 보내기' }))
  expect(await screen.findByText('내용을 입력해 주세요.')).toBeInTheDocument()

  await fill()
  fireEvent.change(screen.getByLabelText('첨부파일'), { target: { files: [1, 2, 3, 4].map((value) => new File(['f'], `${value}.txt`)) } })
  fireEvent.click(screen.getByRole('button', { name: '문의 보내기' }))
  expect(await screen.findByText(/모두 합해 5개까지 올릴 수 있습니다/)).toBeInTheDocument()
  expect(fetchMock).not.toHaveBeenCalled()
})

test('접수 제한에 걸리면 이유를 알리고 입력을 남긴다', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }))
  render(<BusinessInquiryForm />)
  await fill()
  fireEvent.click(screen.getByRole('button', { name: '문의 보내기' }))
  expect(await screen.findByText(/한 시간 뒤에 다시 시도/)).toBeInTheDocument()
  expect(screen.getByLabelText(/제목/)).toHaveValue('제작 문의')
})
