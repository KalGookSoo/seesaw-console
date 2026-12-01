import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Alert } from './Alert'
import { AlertGuide } from './AlertGuide'

afterEach(cleanup)

test('알림은 기본적으로 자동 읽기를 강제하지 않고 필요한 역할을 전달한다', () => {
  const { container } = render(<><Alert title="안내">내용</Alert><Alert variant="danger" title="오류" role="alert">저장 실패</Alert></>)
  expect(screen.getAllByRole('alert')).toHaveLength(1)
  expect(container.querySelector('.alert--info')).not.toHaveAttribute('role')
  expect(screen.getByRole('alert')).toHaveTextContent('저장 실패')
})

test('닫은 알림은 다시 표시할 수 있고 포커스가 복구 버튼으로 이동한다', async () => {
  render(<AlertGuide />)
  fireEvent.click(screen.getByRole('button', { name: '새로운 관리 기능 안내 알림 닫기' }))
  const leaving = screen.getByText('워크스페이스에서 사이트를 관리할 수 있습니다.').closest('.alert')!
  expect(leaving).toHaveAttribute('aria-hidden', 'true')
  await waitFor(() => expect(screen.queryByText('워크스페이스에서 사이트를 관리할 수 있습니다.')).not.toBeInTheDocument())
  const restore = screen.getByRole('button', { name: '알림 다시 표시' })
  expect(restore).toHaveFocus()
  fireEvent.click(restore)
  expect(screen.getByText('워크스페이스에서 사이트를 관리할 수 있습니다.')).toBeInTheDocument()
})
