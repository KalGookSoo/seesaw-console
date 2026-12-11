import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { CategoryTypePicker } from './CategoryTypePicker'

afterEach(cleanup)

test('지금 유형을 보여 주고 모달에서 설명을 보고 다른 유형을 고른다', () => {
  const onChange = vi.fn()
  render(<CategoryTypePicker value="BOARD" onChange={onChange} />)
  expect(screen.getByRole('group', { name: '카테고리 유형' })).toHaveTextContent('게시판')
  fireEvent.click(screen.getByRole('button', { name: '유형 바꾸기' }))
  const dialog = screen.getByRole('dialog', { name: '카테고리 유형 선택' })
  expect(within(dialog).getAllByRole('radio')).toHaveLength(7)
  expect(within(dialog).getByRole('radio', { name: '게시판' })).toHaveAttribute('aria-checked', 'true')
  fireEvent.click(within(dialog).getByRole('radio', { name: '페이지' }))
  expect(within(dialog).getByRole('status')).toHaveTextContent('‘게시판’에서 ‘페이지’(으)로 바꿉니다.')
  fireEvent.click(within(dialog).getByRole('button', { name: '페이지(으)로 선택' }))
  expect(onChange).toHaveBeenCalledWith('STATIC_CONTENT')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('취소하면 유형을 바꾸지 않는다', () => {
  const onChange = vi.fn()
  render(<CategoryTypePicker value="NONE" onChange={onChange} />)
  fireEvent.click(screen.getByRole('button', { name: '유형 바꾸기' }))
  fireEvent.click(screen.getByRole('radio', { name: '일정' }))
  fireEvent.click(screen.getByRole('button', { name: '취소' }))
  expect(onChange).not.toHaveBeenCalled()
})
