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


test('선택한 카테고리의 가상 권한과 정책을 확인하며 권한 미제공은 구분한다', () => {
  render(<CategoryMenuTreeGuide />)
  fireEvent.click(screen.getByRole('button', { name: /공지사항/ }))
  let detail = screen.getByRole('dialog', { name: '공지사항' })
  fireEvent.mouseDown(within(detail).getByRole('tab', { name: '접근 권한' }), { button: 0 })
  expect(detail).toHaveTextContent('일반 사용자 · 읽기허용')
  expect(detail).toHaveTextContent('일반 사용자 · 작성허용 안 함')
  expect(detail).toHaveTextContent('상위 카테고리에서 상속하지 않습니다')
  fireEvent.click(within(detail).getByRole('button', { name: '패널 닫기' }))
  fireEvent.click(screen.getByRole('button', { name: /이용 안내/ }))
  detail = screen.getByRole('dialog', { name: '이용 안내' })
  fireEvent.mouseDown(within(detail).getByRole('tab', { name: '접근 권한' }), { button: 0 })
  expect(detail).toHaveTextContent('권한 정보가 제공되지 않았습니다')
})
