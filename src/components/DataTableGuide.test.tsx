import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { DataTableGuide } from './DataTableGuide'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })
test('계정 예시에서 검색과 정렬, 페이지 이동이 동작한다', () => {
  render(<DataTableGuide />)
  const demo = screen.getByRole('region', { name: '계정 목록 예시' })
  const table = within(demo).getByRole('table', { name: '계정 목록' })
  expect(within(table).getByText('haru')).toBeInTheDocument()
  fireEvent.click(within(demo).getByRole('button', { name: '아이디' }))
  expect(within(table).getByRole('columnheader', { name: '아이디' })).toHaveAttribute('aria-sort', 'ascending')
  fireEvent.click(within(demo).getByRole('button', { name: '다음 페이지' }))
  expect(within(table).getByText('yoon')).toBeInTheDocument()
  fireEvent.click(within(demo).getByRole('button', { name: /^필터/ }))
  fireEvent.change(screen.getByLabelText('키워드'), { target: { value: 'haru' } })
  fireEvent.click(screen.getByRole('button', { name: '적용하기' }))
  expect(within(table).getByText('haru')).toBeInTheDocument()
  expect(within(table).queryByText('yoon')).not.toBeInTheDocument()
})
test('빈 결과와 로딩 및 오류 상태를 안내한다', () => {
  render(<DataTableGuide />)
  expect(screen.getByText('표시할 항목이 없습니다.')).toBeInTheDocument()
  expect(screen.getByText('목록을 불러오고 있습니다.')).toBeInTheDocument()
  expect(screen.getByText('목록을 불러오지 못했습니다.')).toBeInTheDocument()
})
