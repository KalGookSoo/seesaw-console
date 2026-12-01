import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Pagination } from './Pagination'

afterEach(cleanup)

test('현재 페이지와 전체 페이지를 표시하고 이전·다음으로 이동한다', () => {
  const change = vi.fn()
  render(<Pagination page={50} totalPages={1000} onPageChange={change} />)
  expect(screen.getByText(/50 \/ 1000/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '이전 페이지' }))
  fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }))
  expect(change.mock.calls).toEqual([[49], [51]])
})

test('바로가기에서 페이지 번호를 제출하면 이동하고 팝오버가 닫힌다', () => {
  const change = vi.fn()
  render(<Pagination page={99} totalPages={1000} onPageChange={change} />)
  expect(screen.getByText(/99 \/ 1000/)).toHaveStyle({ minWidth: '11ch' })
  fireEvent.click(screen.getByRole('button', { name: /페이지 바로가기/ }))
  const popup = screen.getByRole('dialog', { name: '페이지 바로가기' })
  const input = within(popup).getByLabelText('페이지 바로가기')
  fireEvent.change(input, { target: { value: '100' } })
  fireEvent.submit(input.closest('form')!)
  expect(change).toHaveBeenCalledWith(100)
  expect(screen.queryByRole('dialog', { name: '페이지 바로가기' })).not.toBeInTheDocument()
})

test('범위 밖이나 숫자가 아닌 값은 이동하지 않고 오류를 안내한다', () => {
  const change = vi.fn()
  render(<Pagination page={3} totalPages={10} onPageChange={change} />)
  fireEvent.click(screen.getByRole('button', { name: /페이지 바로가기/ }))
  const input = screen.getByLabelText('페이지 바로가기', { selector: 'input' })
  for (const value of ['', '0', '11', '1.5', 'abc']) {
    fireEvent.change(input, { target: { value } })
    fireEvent.submit(input.closest('form')!)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(change).not.toHaveBeenCalled()
  }
  expect(screen.getByRole('alert')).toHaveTextContent('1부터 10 사이')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog', { name: '페이지 바로가기' })).not.toBeInTheDocument()
})

test('처음과 마지막에서 이전·다음을 비활성화하고 빈 결과를 표시한다', () => {
  const change = vi.fn()
  const { rerender } = render(<Pagination page={1} totalPages={3} onPageChange={change} />)
  expect(screen.getByRole('button', { name: '이전 페이지' })).toBeDisabled()
  rerender(<Pagination page={3} totalPages={3} onPageChange={change} />)
  expect(screen.getByRole('button', { name: '다음 페이지' })).toBeDisabled()
  rerender(<Pagination page={1} totalPages={0} onPageChange={change} />)
  expect(screen.getByText('표시할 페이지가 없습니다.')).toBeInTheDocument()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})
