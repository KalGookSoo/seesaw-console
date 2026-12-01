import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { ButtonGroupGuide } from './ButtonGroupGuide'

afterEach(cleanup)

test('그룹의 이름과 버튼 선택 상태를 접근 가능하게 제공한다', () => {
  render(<ButtonGroupGuide />)
  expect(screen.getByRole('group', { name: '문서 작업' })).toBeInTheDocument()
  const list = screen.getByRole('button', { name: '목록' })
  const grid = screen.getByRole('button', { name: '격자' })
  expect(list).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(grid)
  expect(grid).toHaveAttribute('aria-pressed', 'true')
  expect(list).toHaveAttribute('aria-pressed', 'false')
  expect(screen.getByRole('group', { name: '정렬 순서' })).toHaveClass('button-group--vertical')
})
