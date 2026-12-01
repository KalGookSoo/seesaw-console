import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { CloseButton } from './CloseButton'
import { CloseButtonGuide } from './CloseButtonGuide'

afterEach(cleanup)

test('접근 가능한 이름과 닫기 동작을 제공한다', () => {
  const onClick = vi.fn()
  render(<CloseButton label="알림 닫기" onClick={onClick} />)
  const button = screen.getByRole('button', { name: '알림 닫기' })
  expect(button).toHaveAttribute('type', 'button')
  fireEvent.click(button)
  expect(onClick).toHaveBeenCalledOnce()
})

test('닫기와 다시 보기 예시가 동작한다', () => {
  render(<CloseButtonGuide />)
  fireEvent.click(screen.getByRole('button', { name: '안내 닫기' }))
  expect(screen.queryByRole('button', { name: '안내 닫기' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '안내 다시 보기' }))
  expect(screen.getByRole('button', { name: '안내 닫기' })).toBeInTheDocument()
})
