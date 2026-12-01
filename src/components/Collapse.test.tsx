import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { CollapseGuide } from './CollapseGuide'

afterEach(cleanup)

test('독립적인 영역을 펼치고 다시 접을 수 있다', async () => {
  render(<CollapseGuide />)
  const trigger = screen.getByRole('button', { name: '상세 내용 보기' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(trigger)
  expect(screen.getByRole('button', { name: '상세 내용 접기' })).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText(/접힌 영역은 추가 설명/)).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: '상세 내용 접기' }))
  await waitFor(() => expect(screen.queryByText(/접힌 영역은 추가 설명/)).not.toBeInTheDocument())
})

test('추가 옵션을 닫았다 다시 열어도 입력값이 유지된다', () => {
  render(<CollapseGuide />)
  fireEvent.click(screen.getByRole('button', { name: '추가 옵션' }))
  fireEvent.change(screen.getByPlaceholderText('표시 이름을 입력하세요'), { target: { value: '예시' } })
  fireEvent.click(screen.getByRole('button', { name: '옵션 접기' }))
  fireEvent.click(screen.getByRole('button', { name: '추가 옵션' }))
  expect(screen.getByPlaceholderText('표시 이름을 입력하세요')).toHaveValue('예시')
  expect(screen.getByRole('button', { name: '사용할 수 없는 안내' })).toBeDisabled()
})
