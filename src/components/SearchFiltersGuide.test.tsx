import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, expect, test, vi } from 'vitest'
import { SearchFiltersGuide } from './SearchFiltersGuide'

afterEach(cleanup)
beforeAll(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })

test('팝오버에서 키워드와 기간을 적용하고 개별 제거한다', () => {
  render(<SearchFiltersGuide />)
  fireEvent.click(screen.getByRole('button', { name: '필터' }))
  fireEvent.change(screen.getByLabelText('키워드'), { target: { value: '  seesaw  ' } })
  fireEvent.change(screen.getByLabelText('시작일'), { target: { value: '2026-12-01' } })
  fireEvent.click(screen.getByRole('button', { name: '적용하기' }))
  expect(screen.getByText('검색어: seesaw')).toBeInTheDocument()
  expect(screen.getByText('시작일: 2026-12-01')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '검색어: seesaw 필터 제거' }))
  expect(screen.queryByText('검색어: seesaw')).not.toBeInTheDocument()
  expect(screen.getByText('시작일: 2026-12-01')).toBeInTheDocument()
})
