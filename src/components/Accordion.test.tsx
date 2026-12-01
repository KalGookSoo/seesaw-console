import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Accordion } from './Accordion'

const items = [{ value: 'one', title: '첫 번째', content: '첫 번째 내용' }, { value: 'two', title: '두 번째', content: '두 번째 내용' }, { value: 'disabled', title: '비활성', content: '비활성 내용', disabled: true }]
afterEach(cleanup)

test('단일 아코디언은 하나만 열고 다시 닫을 수 있다', () => {
  render(<Accordion type="single" items={items} headingLevel={4} />)
  const first = screen.getByRole('button', { name: '첫 번째' })
  const second = screen.getByRole('button', { name: '두 번째' })
  expect(screen.getByRole('heading', { name: '첫 번째', level: 4 })).toBeInTheDocument()
  fireEvent.click(first)
  expect(first).toHaveAttribute('aria-expanded', 'true')
  fireEvent.click(second)
  expect(first).toHaveAttribute('aria-expanded', 'false')
  expect(second).toHaveAttribute('aria-expanded', 'true')
  fireEvent.click(second)
  expect(second).toHaveAttribute('aria-expanded', 'false')
  expect(screen.getByRole('button', { name: '비활성' })).toBeDisabled()
})

test('다중 아코디언은 여러 항목을 동시에 열 수 있다', () => {
  render(<Accordion type="multiple" items={items} />)
  fireEvent.click(screen.getByRole('button', { name: '첫 번째' }))
  fireEvent.click(screen.getByRole('button', { name: '두 번째' }))
  expect(screen.getByRole('button', { name: '첫 번째' })).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('button', { name: '두 번째' })).toHaveAttribute('aria-expanded', 'true')
})

test('방향키로 활성 항목 사이를 이동한다', () => {
  render(<Accordion type="single" items={items} />)
  const first = screen.getByRole('button', { name: '첫 번째' })
  first.focus()
  fireEvent.keyDown(first, { key: 'ArrowDown' })
  expect(screen.getByRole('button', { name: '두 번째' })).toHaveFocus()
})
