import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Input } from './Input'

afterEach(cleanup)

test('레이블로 입력란을 찾고 입력할 수 있다', () => {
  const onChange = vi.fn()
  render(<><label htmlFor="username">아이디</label><Input id="username" onChange={onChange} /></>)
  const input = screen.getByRole('textbox', { name: '아이디' })
  fireEvent.change(input, { target: { value: 'tester' } })
  expect(onChange).toHaveBeenCalledOnce()
})

test('오류와 설명을 접근 가능한 속성으로 전달한다', () => {
  render(<><Input aria-label="아이디" invalid aria-describedby="error" /><span id="error">아이디를 확인하세요.</span></>)
  expect(screen.getByRole('textbox', { name: '아이디' })).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByRole('textbox', { name: '아이디' })).toHaveAccessibleDescription('아이디를 확인하세요.')
})

test('체크박스와 날짜 입력에 고유 타입과 상태를 유지한다', () => {
  render(<><Input type="checkbox" aria-label="동의" disabled /><Input type="date" aria-label="날짜" /></>)
  expect(screen.getByRole('checkbox', { name: '동의' })).toBeDisabled()
  expect(screen.getByLabelText('날짜')).toHaveAttribute('type', 'date')
})
