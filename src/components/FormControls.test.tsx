import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Switch } from './Switch'
import { Textarea } from './Textarea'

afterEach(cleanup)

test('여러 줄 입력에 오류 설명을 연결한다', () => {
  render(<><label htmlFor="detail">설명</label><Textarea id="detail" invalid aria-describedby="detail-error" /><p id="detail-error">설명을 입력하세요.</p></>)
  const textarea = screen.getByRole('textbox', { name: '설명' })
  expect(textarea).toHaveAttribute('aria-invalid', 'true')
  expect(textarea).toHaveAccessibleDescription('설명을 입력하세요.')
})

test('스위치는 체크 상태와 비활성 상태를 제공한다', () => {
  const onChange = vi.fn()
  render(<><Switch aria-label="알림" onChange={onChange} /><Switch aria-label="잠금" disabled /></>)
  const toggle = screen.getByRole('switch', { name: '알림' })
  fireEvent.click(toggle)
  expect(toggle).toBeChecked()
  expect(onChange).toHaveBeenCalledOnce()
  expect(screen.getByRole('switch', { name: '잠금' })).toBeDisabled()
})
