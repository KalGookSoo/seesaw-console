import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { PopoverGuide } from './PopoverGuide'

afterEach(cleanup)

test('안내 팝오버를 열고 Escape로 닫으면 트리거로 포커스가 돌아간다', async () => {
  render(<PopoverGuide />)
  const trigger = screen.getByRole('button', { name: '도움말 보기' })
  fireEvent.click(trigger)
  expect(screen.getByRole('dialog', { name: '사이트 공개 안내' })).toBeInTheDocument()
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog', { name: '사이트 공개 안내' })).not.toBeInTheDocument()
  await waitFor(() => expect(trigger).toHaveFocus())
})

test('설정 팝오버에서 드롭다운을 사용할 수 있다', () => {
  render(<PopoverGuide />)
  fireEvent.click(screen.getByRole('button', { name: '정렬 설정' }))
  const popup = screen.getByRole('dialog', { name: '정렬 설정' })
  expect(within(popup).getByRole('combobox', { name: '정렬 기준' })).toBeInTheDocument()
  fireEvent.click(within(popup).getByRole('button', { name: '적용' }))
  expect(screen.queryByRole('dialog', { name: '정렬 설정' })).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('최신순')
})
