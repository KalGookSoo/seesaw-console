import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { CategoryTypePicker } from './CategoryTypePicker'

afterEach(cleanup)

test('만들 때는 바꿀 수 없다는 안내와 함께 모달에서 유형을 고른다', () => {
  const onChange = vi.fn()
  render(<CategoryTypePicker value="BOARD" onChange={onChange} />)
  expect(screen.getByRole('group', { name: '카테고리 유형' })).toHaveTextContent('게시판')
  expect(screen.getByText(/만든 뒤에는 유형을 바꿀 수 없습니다/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '유형 고르기' }))
  const dialog = screen.getByRole('dialog', { name: '카테고리 유형 선택' })
  expect(within(dialog).getAllByRole('radio')).toHaveLength(6)
  expect(within(dialog).getByRole('radio', { name: '게시판' })).toHaveAttribute('aria-checked', 'true')
  fireEvent.click(within(dialog).getByRole('radio', { name: '페이지' }))
  fireEvent.click(within(dialog).getByRole('button', { name: '페이지(으)로 선택' }))
  expect(onChange).toHaveBeenCalledWith('STATIC_CONTENT')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('취소하면 유형을 바꾸지 않는다', () => {
  const onChange = vi.fn()
  render(<CategoryTypePicker value="NONE" onChange={onChange} />)
  fireEvent.click(screen.getByRole('button', { name: '유형 고르기' }))
  fireEvent.click(screen.getByRole('radio', { name: '일정' }))
  fireEvent.click(screen.getByRole('button', { name: '취소' }))
  expect(onChange).not.toHaveBeenCalled()
})

test('만든 뒤에는 유형을 보여 주기만 하고 바꿀 수 없다고 안내한다', () => {
  render(<CategoryTypePicker value="STATIC_CONTENT" readOnly />)
  expect(screen.getByRole('group', { name: '카테고리 유형' })).toHaveTextContent('페이지')
  expect(screen.queryByRole('button', { name: '유형 고르기' })).not.toBeInTheDocument()
  expect(screen.getByText(/바꿀 수 없습니다/)).toBeInTheDocument()
})

test('상점은 준비 중이라 고를 수 없다', () => {
  render(<CategoryTypePicker value="BOARD" onChange={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: '유형 고르기' }))
  const store = screen.getByRole('radio', { name: '상점' })
  expect(store).toBeDisabled()
  expect(store).toHaveTextContent('준비 중')
})
