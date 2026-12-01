import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Dropdown } from './Dropdown'

afterEach(cleanup)

test('드롭다운은 레이블과 선택값을 제공한다', () => {
  render(<><label htmlFor="status">상태</label><Dropdown id="status" defaultValue="active" options={[{ value: 'active', label: '사용 중' }]} /></>)
  expect(screen.getByRole('combobox', { name: '상태' })).toHaveTextContent('사용 중')
})

test('비활성 드롭다운은 선택할 수 없다', () => {
  render(<Dropdown aria-label="상태" disabled options={[]} />)
  expect(screen.getByRole('combobox', { name: '상태' })).toBeDisabled()
})
