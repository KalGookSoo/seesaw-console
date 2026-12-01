import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Pagination } from './Pagination'

let resize: () => void
beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { constructor(callback: () => void) { resize = callback } observe() {} disconnect() {} })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

test('많은 페이지에서 현재 위치와 처음·끝을 표시하고 이동한다', () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(700)
  const change = vi.fn()
  render(<Pagination page={50} totalPages={100} onPageChange={change} />)
  const nav = screen.getByRole('navigation', { name: '페이지 탐색' })
  expect(within(nav).getByRole('button', { name: '50페이지' })).toHaveAttribute('aria-current', 'page')
  for (const number of [1, 49, 51, 100]) expect(within(nav).getByRole('button', { name: `${number}페이지` })).toBeInTheDocument()
  fireEvent.click(within(nav).getByRole('button', { name: '다음 페이지' }))
  expect(change).toHaveBeenCalledWith(51)
})

test('좁아지면 주변 번호를 줄이고 다시 넓어지면 복원한다', () => {
  let width = 700
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width)
  render(<Pagination page={50} totalPages={100} onPageChange={() => {}} />)
  expect(screen.getByRole('button', { name: '49페이지' })).toBeInTheDocument()
  width = 320
  act(() => resize())
  expect(screen.queryByRole('button', { name: '49페이지' })).not.toBeInTheDocument()
  for (const number of [1, 50, 100]) expect(screen.getByRole('button', { name: `${number}페이지` })).toBeInTheDocument()
  width = 700
  act(() => resize())
  expect(screen.getByRole('button', { name: '49페이지' })).toBeInTheDocument()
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
