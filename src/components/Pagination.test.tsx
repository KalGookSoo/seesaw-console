import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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

test('페이지 자릿수가 바뀌어도 표시 영역의 너비를 유지한다', () => {
  const { rerender } = render(<Pagination page={99} totalPages={1000} onPageChange={() => {}} />)
  const count = screen.getByText(/99 \/ 1000/)
  expect(count).toHaveStyle({ minWidth: '11ch' })
  rerender(<Pagination page={100} totalPages={1000} onPageChange={() => {}} />)
  expect(screen.getByText(/100 \/ 1000/)).toHaveStyle({ minWidth: '11ch' })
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
