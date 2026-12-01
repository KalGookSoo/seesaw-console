import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { ToastGuide } from './ToastGuide'

afterEach(() => { cleanup(); vi.useRealTimers() })

test('토스트가 생성되고 자동으로 닫힌다', () => {
  vi.useFakeTimers()
  render(<ToastGuide />)
  fireEvent.click(screen.getByRole('button', { name: '성공' }))
  expect(screen.getByRole('status')).toHaveTextContent('저장 완료')
  act(() => vi.advanceTimersByTime(6000))
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

test('오류는 유지되고 닫기 버튼으로 제거할 수 있다', () => {
  vi.useFakeTimers()
  render(<ToastGuide />)
  fireEvent.click(screen.getByRole('button', { name: '오류' }))
  act(() => vi.advanceTimersByTime(10000))
  expect(screen.getByRole('alert')).toHaveTextContent('저장 실패')
  fireEvent.click(screen.getByRole('button', { name: '저장 실패 알림 닫기' }))
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('포커스하거나 마우스를 올리면 자동 닫기가 일시 중지된다', () => {
  vi.useFakeTimers()
  render(<ToastGuide />)
  fireEvent.click(screen.getByRole('button', { name: '안내' }))
  const toast = screen.getByRole('status').parentElement!
  fireEvent.mouseEnter(toast)
  act(() => vi.advanceTimersByTime(10000))
  expect(screen.getByRole('status')).toBeInTheDocument()
  fireEvent.mouseLeave(toast)
  act(() => vi.advanceTimersByTime(6000))
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})
