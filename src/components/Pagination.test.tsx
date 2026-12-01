import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Pagination } from './Pagination'

afterEach(cleanup)

test('현재 페이지와 전체 페이지를 표시하고 이전·다음으로 이동한다', () => {
  const change = vi.fn()
  render(<Pagination page={50} totalPages={1000} onPageChange={change} />)
  expect(screen.getByRole('textbox', { name: '이동할 페이지' })).toHaveValue('50')
  expect(screen.getByLabelText('전체 1000페이지')).toHaveTextContent('1000')
  fireEvent.click(screen.getByRole('button', { name: '이전 페이지' }))
  fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }))
  expect(change.mock.calls).toEqual([[49], [51]])
})

test('페이지 번호를 입력하고 Enter를 누르면 해당 페이지로 이동한다', () => {
  const change = vi.fn()
  const { rerender } = render(<Pagination page={99} totalPages={1000} onPageChange={change} />)
  const input = screen.getByRole('textbox', { name: '이동할 페이지' })
  expect(input).toHaveStyle({ width: '4ch' })
  fireEvent.change(input, { target: { value: '100' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(change).toHaveBeenCalledWith(100)
  rerender(<Pagination page={100} totalPages={1000} onPageChange={change} />)
  expect(input).toHaveValue('100')
  expect(input).toHaveStyle({ width: '4ch' })
})

test('범위 밖이나 숫자가 아닌 값은 이동하지 않고 오류를 안내한다', () => {
  const change = vi.fn()
  render(<Pagination page={3} totalPages={10} onPageChange={change} />)
  const input = screen.getByRole('textbox', { name: '이동할 페이지' })
  for (const value of ['', '0', '11', '1.5', 'abc']) {
    fireEvent.change(input, { target: { value } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(change).not.toHaveBeenCalled()
  }
  expect(screen.getByRole('alert')).toHaveTextContent('1부터 10 사이')
  fireEvent.blur(input)
  expect(input).toHaveValue('3')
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
