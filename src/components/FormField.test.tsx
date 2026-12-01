import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { FormField } from './FormField'
import { FormFieldGuide } from './FormFieldGuide'

afterEach(cleanup)

test('라벨과 필수 속성 및 도움말과 오류를 연결한다', () => {
  render(<FormField label="아이디" required hint="영문으로 입력" error="아이디를 입력하세요" />)
  const input = screen.getByRole('textbox', { name: '아이디' })
  expect(input).toBeRequired()
  expect(input).toHaveAttribute('aria-invalid', 'true')
  expect(input).toHaveAccessibleDescription('영문으로 입력 아이디를 입력하세요')
})

test('사용자 지정 설명과 도움말을 함께 연결한다', () => {
  render(<><span id="extra">추가 안내</span><FormField label="이름" aria-describedby="extra" hint="도움말" /></>)
  expect(screen.getByRole('textbox', { name: '이름' })).toHaveAccessibleDescription('추가 안내 도움말')
})

test('입력 후 포커스를 벗어나면 오류가 표시되고 수정하면 사라진다', () => {
  render(<FormFieldGuide />)
  const input = screen.getByRole('textbox', { name: '아이디' })
  fireEvent.blur(input)
  expect(input).toHaveAccessibleDescription('입력란을 벗어나면 확인합니다. 아이디를 입력해 주세요.')
  fireEvent.change(input, { target: { value: 'seesaw' } })
  expect(input).not.toHaveAttribute('aria-invalid')
})
