import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { DateTimeDropdown } from './DateTimeDropdown'
import { isoWeeks } from './dateTimeUtils'

afterEach(cleanup)

test('날짜와 시간에 필요한 드롭다운을 접근 가능한 이름으로 제공한다', () => {
  render(<DateTimeDropdown type="datetime-local" label="시작 일시" name="start" />)
  for (const part of ['연도', '월', '일', '시', '분']) {
    expect(screen.getByRole('combobox', { name: `시작 일시 ${part}` })).toBeInTheDocument()
  }
  expect(document.querySelector('input[name="start"]')).toHaveValue('')
})

test('ISO 주 수는 연도에 따라 52주 또는 53주다', () => {
  expect(isoWeeks(2020)).toBe(53)
  expect(isoWeeks(2021)).toBe(52)
})
