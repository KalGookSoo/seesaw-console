import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { SearchField } from './SearchField'

afterEach(cleanup)

test('검색어를 입력하고 제출하면 정리된 값을 전달한다', () => {
  const onSearch = vi.fn()
  render(<SearchField label="사이트 검색" onSearch={onSearch} />)
  const input = screen.getByRole('searchbox', { name: '사이트 검색' })
  fireEvent.change(input, { target: { value: '  seesaw  ' } })
  fireEvent.submit(screen.getByRole('search', { name: '사이트 검색' }))
  expect(onSearch).toHaveBeenCalledWith('seesaw')
})

test('지우기는 검색을 실행하지 않고 입력란에 포커스를 돌린다', () => {
  const onSearch = vi.fn()
  render(<SearchField label="사이트 검색" defaultValue="seesaw" onSearch={onSearch} />)
  const input = screen.getByRole('searchbox', { name: '사이트 검색' })
  fireEvent.click(screen.getByRole('button', { name: '검색어 지우기' }))
  expect(input).toHaveValue('')
  expect(input).toHaveFocus()
  expect(onSearch).not.toHaveBeenCalled()
})

test('비활성 상태에서는 검색할 수 없다', () => {
  render(<SearchField label="사이트 검색" disabled onSearch={() => {}} />)
  expect(screen.getByRole('searchbox', { name: '사이트 검색' })).toBeDisabled()
  expect(screen.getByRole('button', { name: '검색' })).toBeDisabled()
})
