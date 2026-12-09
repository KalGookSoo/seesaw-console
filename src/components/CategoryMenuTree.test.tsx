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
  expect(detail).toHaveTextContent('다른 회원의 글 읽기')
  expect(detail).toHaveTextContent('허용 안 함')
  expect(detail).toHaveTextContent('상위 카테고리에서 상속하지 않습니다')
  fireEvent.click(within(detail).getByRole('button', { name: '패널 닫기' }))
  fireEvent.click(screen.getByRole('button', { name: /이용 안내/ }))
  detail = screen.getByRole('dialog', { name: '이용 안내' })
  fireEvent.mouseDown(within(detail).getByRole('tab', { name: '접근 권한' }), { button: 0 })
  expect(detail).toHaveTextContent('권한 정보를 불러오지 않았습니다')
})

test('카테고리 정보와 권한을 저장 없는 미리보기로 편집한다', () => {
  render(<CategoryMenuTreeGuide />)
  fireEvent.click(screen.getByRole('button', { name: /공지사항/ }))
  const detail = screen.getByRole('dialog', { name: '공지사항' })
  fireEvent.click(within(detail).getByRole('button', { name: '정보 편집' }))
  const name = within(detail).getByRole('textbox', { name: /카테고리 이름/ })
  fireEvent.change(name, { target: { value: '새 이름' } })
  expect(name).toHaveValue('새 이름')
  expect(within(detail).getByRole('button', { name: '변경 사항 저장' })).toBeDisabled()
  fireEvent.click(within(detail).getByRole('button', { name: '취소' }))
  fireEvent.mouseDown(within(detail).getByRole('tab', { name: '접근 권한' }), { button: 0 })
  fireEvent.click(within(detail).getByRole('button', { name: '권한 편집' }))
  expect(detail).toHaveTextContent('아래 설정은 미리보기이며 저장되지 않습니다')
  fireEvent.click(within(detail).getByRole('switch', { name: '공개 글 읽기' }))
  expect(within(detail).getByRole('switch', { name: '다른 회원의 글 읽기' })).toBeChecked()
  expect(within(detail).getByRole('button', { name: '변경 사항 저장' })).toBeDisabled()
})

test('카테고리 유형과 노출 상태를 항목에서 확인한다', () => {
  render(<CategoryMenuTreeGuide />)
  const item = screen.getByRole('button', { name: /공지사항/ })
  expect(item).toHaveTextContent('게시판')
  expect(item).toHaveTextContent('카테고리 노출')
  expect(item).toHaveTextContent('사이트 메인 노출')
  const hiddenItem = screen.getByRole('button', { name: /이용 안내/ })
  expect(hiddenItem).toHaveTextContent('카테고리 비노출')
  expect(hiddenItem).toHaveTextContent('사이트 메인 비노출')
})
