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
