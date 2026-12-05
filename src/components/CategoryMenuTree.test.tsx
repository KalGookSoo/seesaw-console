import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { CategoryMenuTreeGuide } from './CategoryMenuTreeGuide'

afterEach(cleanup)

test('카테고리 계층을 접고 펼치며 선택한 노출 설정을 구분한다', () => {
  render(<CategoryMenuTreeGuide />)
  const toggle = screen.getByRole('button', { name: '소개 하위 항목' })
  fireEvent.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByRole('button', { name: /이용 안내/ })).not.toBeInTheDocument()
  fireEvent.click(toggle)
  fireEvent.click(screen.getByRole('button', { name: /이용 안내/ }))
  const detail = screen.getAllByLabelText('선택한 카테고리 정보')[0]
  expect(within(detail).getByRole('heading', { name: '이용 안내' })).toBeInTheDocument()
  expect(detail).toHaveTextContent('카테고리 노출비노출')
  expect(detail).toHaveTextContent('사이트 메인 노출비노출')
  expect(screen.getByText('등록된 카테고리가 없습니다.')).toBeInTheDocument()
})
