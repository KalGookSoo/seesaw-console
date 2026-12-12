import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { ConfirmationDialog } from './ConfirmationDialog'

afterEach(cleanup)
const props = { open: true, title: '글을 삭제할까요?', description: '되돌릴 수 없습니다.', confirmLabel: '삭제' }

test('대상과 결과를 알리고 취소와 실행을 구분한다', () => {
  const onConfirm = vi.fn(), onOpenChange = vi.fn()
  render(<ConfirmationDialog {...props} onConfirm={onConfirm} onOpenChange={onOpenChange} />)
  expect(screen.getByRole('alertdialog', { name: '글을 삭제할까요?' })).toHaveAccessibleDescription('되돌릴 수 없습니다.')
  fireEvent.click(screen.getByRole('button', { name: '취소' }))
  expect(onOpenChange).toHaveBeenCalledWith(false)
  expect(onConfirm).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: '삭제' }))
  expect(onConfirm).toHaveBeenCalledOnce()
})

test('처리 중에는 Escape로 닫히지 않고 중복 실행을 막는다', () => {
  const onOpenChange = vi.fn()
  render(<ConfirmationDialog {...props} pending onConfirm={() => {}} onOpenChange={onOpenChange} />)
  fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' })
  expect(onOpenChange).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: '처리 중…' })).toBeDisabled()
})

test('실패 이유를 대화상자 안에서 알린다', () => {
  render(<ConfirmationDialog {...props} error="하위 항목이 남아 있습니다." onConfirm={() => {}} onOpenChange={() => {}} />)
  expect(screen.getByRole('alert')).toHaveTextContent('하위 항목이 남아 있습니다.')
})
