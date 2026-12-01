import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { SearchFiltersGuide } from './SearchFiltersGuide'

afterEach(cleanup)

test('검색 조건과 정렬 기준을 표시하고 검색어와 함께 적용한다', () => {
  render(<SearchFiltersGuide />)
  expect(screen.getByRole('combobox', { name: '검색 대상' })).toHaveTextContent('전체')
  expect(screen.getByRole('combobox', { name: '정렬 기준' })).toHaveTextContent('최신순')
  fireEvent.change(screen.getByRole('searchbox', { name: '검색어' }), { target: { value: '사이트' } })
  fireEvent.submit(screen.getByRole('search', { name: '검색어' }))
  expect(screen.getByRole('status')).toHaveTextContent('검색 대상: 전체 · 정렬: 최신순 · 검색어: 사이트')
  fireEvent.click(screen.getByRole('button', { name: '조건 초기화' }))
  expect(screen.getByRole('searchbox', { name: '검색어' })).toHaveValue('')
  expect(screen.getByRole('status')).toHaveTextContent('검색 조건이 초기화되었습니다.')
})
