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

test('위치 지정 배지는 의미를 부모 컨트롤에 제공할 수 있다', () => {
  render(<span><button aria-label="알림, 읽지 않은 알림 5개">알림</button><Badge variant="danger" positioned aria-hidden="true">5</Badge></span>)
  expect(screen.getByRole('button', { name: '알림, 읽지 않은 알림 5개' })).toBeInTheDocument()
  expect(screen.getByText('5')).toHaveClass('badge--positioned')
  expect(screen.getByText('5')).toHaveAttribute('aria-hidden', 'true')
})
