import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Badge } from './Badge'

afterEach(cleanup)

test('상태 문구와 변형을 표시한다', () => {
  render(<Badge variant="success" dot>활성</Badge>)
  const badge = screen.getByText('활성')
  expect(badge).toHaveClass('badge--success')
  expect(badge.querySelector('.badge-dot')).toHaveAttribute('aria-hidden', 'true')
})
