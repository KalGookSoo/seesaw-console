import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { PasswordIssuanceResult } from './PasswordIssuanceResult'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('발급 결과는 기본적으로 숨기며 표시를 전환하고 닫을 수 있다', () => {
  const close = vi.fn()
  render(<PasswordIssuanceResult username="sample" password="example" onClose={close} />)
  const input = screen.getByLabelText('발급된 패스워드')
  expect(input).toHaveAttribute('type', 'password')
  fireEvent.click(screen.getByRole('button', { name: '패스워드 보기' }))
  expect(input).toHaveAttribute('type', 'text')
  expect(screen.getByRole('button', { name: '패스워드 숨기기' })).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(screen.getByRole('button', { name: '패스워드 숨기기' }))
  expect(input).toHaveAttribute('type', 'password')
  fireEvent.click(screen.getByRole('button', { name: '확인' }))
  expect(close).toHaveBeenCalledOnce()
})

test('복사 성공과 실패를 안내한다', async () => {
  const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('denied'))
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  render(<PasswordIssuanceResult username="sample" password="example" onClose={() => {}} />)
  fireEvent.click(screen.getByRole('button', { name: '복사' }))
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('복사했습니다'))
  expect(writeText).toHaveBeenCalledWith('example')
  fireEvent.click(screen.getByRole('button', { name: '복사' }))
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('복사하지 못했습니다'))
})
