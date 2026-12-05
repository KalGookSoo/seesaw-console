import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { CategoryMenuTreeGuide } from './CategoryMenuTreeGuide'

afterEach(cleanup)

test('계층을 접고 펼치고 상세 패널을 닫으면 선택한 항목으로 포커스가 돌아간다', async () => {
  render(<CategoryMenuTreeGuide />)
  const toggle = screen.getByRole('button', { name: '소개 하위 항목' })
  fireEvent.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByRole('button', { name: /이용 안내/ })).not.toBeInTheDocument()
  fireEvent.click(toggle)
  const trigger = screen.getByRole('button', { name: /이용 안내/ })
  fireEvent.click(trigger)
  const detail = screen.getByRole('dialog', { name: '이용 안내' })
  expect(detail).toHaveTextContent('카테고리 노출비노출')
  expect(detail).toHaveTextContent('사이트 메인 노출비노출')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog', { name: '이용 안내' })).not.toBeInTheDocument()
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(screen.getByText('등록된 카테고리가 없습니다.')).toBeInTheDocument()
})

test('서로 다른 항목은 각자의 정보를 패널에 표시한다', () => {
  render(<CategoryMenuTreeGuide />)
  fireEvent.click(screen.getByRole('button', { name: /공지사항/ }))
  const detail = screen.getByRole('dialog', { name: '공지사항' })
  expect(within(detail).getByText('메인 노출 순서')).toBeInTheDocument()
  expect(detail).toHaveTextContent('사이트 메인 노출노출')
  fireEvent.click(within(detail).getByRole('button', { name: '패널 닫기' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
