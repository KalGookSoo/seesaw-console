import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { SiteListGuide } from './SiteListGuide'

afterEach(cleanup)

test('사이트별 편집 버튼이 선택을 실행하지 않고 수정 모달을 연다', () => {
  render(<SiteListGuide />)
  const list = screen.getAllByRole('region', { name: '할당된 사이트 선택' })[0]
  fireEvent.click(within(list).getByRole('button', { name: '대전 독서모임 수정' }))
  const dialog = screen.getByRole('dialog', { name: '사이트 정보 수정' })
  fireEvent.change(within(dialog).getByLabelText(/사이트 이름/), { target: { value: '새 독서모임' } })
  fireEvent.click(within(dialog).getByRole('button', { name: '저장' }))
  expect(screen.queryByRole('dialog', { name: '사이트 정보 수정' })).not.toBeInTheDocument()
  expect(within(list).getByRole('button', { name: '새 독서모임 선택' })).toBeInTheDocument()
  expect(screen.getByText('새 독서모임 수정 예시를 저장했습니다.')).toBeInTheDocument()
})

test('수정 폼은 노출 설정을 저장하고 50MB 초과 이미지를 제한한다', () => {
  render(<SiteListGuide />)
  const list = screen.getAllByRole('region', { name: '할당된 사이트 선택' })[0]
  fireEvent.click(within(list).getByRole('button', { name: '대전 독서모임 수정' }))
  const dialog = screen.getByRole('dialog', { name: '사이트 정보 수정' })
  expect(within(dialog).getByLabelText(/도메인/)).toHaveValue('reading.example.com')
  expect(within(dialog).getByLabelText('검색 엔진 노출')).toBeChecked()
  fireEvent.click(within(dialog).getByLabelText('검색 엔진 노출'))
  const file = new File(['x'], 'large.png', { type: 'image/png' })
  Object.defineProperty(file, 'size', { value: 50 * 1024 * 1024 + 1 })
  const input = within(dialog).getByLabelText('프로필 이미지')
  fireEvent.change(input, { target: { files: [file] } })
  expect(within(dialog).getByRole('alert')).toHaveTextContent('최대 50MB')
  expect(within(dialog).getByRole('button', { name: '저장' })).toBeDisabled()
  fireEvent.change(input, { target: { files: [] } })
  fireEvent.click(within(dialog).getByRole('button', { name: '저장' }))
  fireEvent.click(within(list).getByRole('button', { name: '대전 독서모임 수정' }))
  expect(within(screen.getByRole('dialog', { name: '사이트 정보 수정' })).getByLabelText('검색 엔진 노출')).not.toBeChecked()
})
