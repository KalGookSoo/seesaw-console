import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Button } from './Button'

afterEach(cleanup)

test('기본 버튼은 폼을 제출하지 않고 클릭을 전달한다', () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>저장</Button>)
  const button = screen.getByRole('button', { name: '저장' })
  expect(button).toHaveAttribute('type', 'button')
  fireEvent.click(button)
  expect(onClick).toHaveBeenCalledOnce()
})

test('비활성 버튼은 클릭되지 않는다', () => {
  const onClick = vi.fn()
  render(<Button disabled onClick={onClick}>저장</Button>)
  const button = screen.getByRole('button', { name: '저장' })
  expect(button).toBeDisabled()
  fireEvent.click(button)
  expect(onClick).not.toHaveBeenCalled()
})
