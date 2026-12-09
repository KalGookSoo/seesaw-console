import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { PermissionSettingsGuide } from './PermissionSettingsGuide'

afterEach(cleanup)

test('익명 읽기를 켜면 회원 읽기가 켜지고 익명 읽기가 켜진 동안 회원 읽기를 끌 수 없다', () => {
  render(<PermissionSettingsGuide />)
  const panel = screen.getByRole('heading', { name: '1:1 문의' }).closest('.permission-editor') as HTMLElement
  const member = within(panel).getByRole('switch', { name: '다른 회원의 글 읽기' })
  const guest = within(panel).getByRole('switch', { name: '공개 글 읽기' })
  fireEvent.click(guest)
  expect(member).toBeChecked()
  expect(guest).toBeChecked()
  expect(within(panel).getByRole('status')).toHaveTextContent('함께 허용')
  fireEvent.click(member)
  expect(member).toBeChecked()
  expect(within(panel).getByRole('status')).toHaveTextContent('먼저 꺼야')
  fireEvent.click(guest)
  fireEvent.click(member)
  expect(member).not.toBeChecked()
})

test('변경 사항을 되돌리고 예시 저장을 할 수 있다', async () => {
  render(<PermissionSettingsGuide />)
  const panel = screen.getByRole('heading', { name: '공지사항' }).closest('.permission-editor') as HTMLElement
  const write = within(panel).getByRole('switch', { name: '새 글 작성' })
  fireEvent.click(write)
  fireEvent.click(within(panel).getByRole('button', { name: '되돌리기' }))
  expect(write).not.toBeChecked()
  fireEvent.click(write)
  fireEvent.click(within(panel).getByRole('button', { name: '변경 사항 저장' }))
  await waitFor(() => expect(within(panel).getByRole('status')).toHaveTextContent('예시 권한을 저장'))
  expect(within(panel).getByRole('button', { name: '변경 사항 저장' })).toBeDisabled()
})

test('선택한 권한에 따라 접근 범위와 본인 글 예외를 안내한다', () => {
  render(<PermissionSettingsGuide />)
  const panel = screen.getByRole('heading', { name: '1:1 문의' }).closest('.permission-editor') as HTMLElement
  expect(within(panel).getByText('회원은 본인 글만 볼 수 있습니다')).toBeInTheDocument()
  expect(within(panel).getByText(/카테고리 불용 여부와 관계없이/)).toBeInTheDocument()
  fireEvent.click(within(panel).getByRole('switch', { name: '공개 글 읽기' }))
  expect(within(panel).getByText('누구나 읽을 수 있습니다')).toBeInTheDocument()
})
