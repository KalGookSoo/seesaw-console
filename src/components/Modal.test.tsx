import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { ModalGuide } from './ModalGuide'

afterEach(cleanup)

test('모달을 열고 Escape로 닫으면 포커스가 돌아간다', async () => {
  render(<ModalGuide />)
  const trigger = screen.getByRole('button', { name: '안내 열기' })
  fireEvent.click(trigger)
  expect(screen.getByRole('dialog', { name: '작업 안내' })).toHaveAttribute('aria-modal', 'true')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog', { name: '작업 안내' })).not.toBeInTheDocument()
  await waitFor(() => expect(trigger).toHaveFocus())
})

test('입력 모달에서 값을 저장하고 닫는다', () => {
  render(<ModalGuide />)
  fireEvent.click(screen.getByRole('button', { name: '이름 입력' }))
  const modal = screen.getByRole('dialog', { name: '이름 변경' })
  fireEvent.change(within(modal).getByLabelText(/표시 이름/), { target: { value: '새 이름' } })
  fireEvent.click(within(modal).getByRole('button', { name: '저장' }))
  expect(screen.queryByRole('dialog', { name: '이름 변경' })).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('새 이름')
})
