import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteFormGuide } from './SiteFormGuide'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

test('이미지 선택과 교체, 취소, 모달 종료 시 미리보기 URL을 해제한다', () => {
  const create = vi.fn().mockReturnValueOnce('blob:first').mockReturnValueOnce('blob:second').mockReturnValueOnce('blob:third')
  const revoke = vi.fn()
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke }))
  render(<SiteFormGuide />)
  fireEvent.click(screen.getByRole('button', { name: '사이트 수정' }))
  const dialog = screen.getByRole('dialog', { name: '사이트 정보 수정' })
  const input = within(dialog).getByLabelText('프로필 이미지')
  fireEvent.change(input, { target: { files: [new File(['a'], 'first.png', { type: 'image/png' })] } })
  expect(within(dialog).getByRole('img', { name: '선택한 프로필 이미지 미리보기' })).toHaveAttribute('src', 'blob:first')
  fireEvent.change(input, { target: { files: [new File(['b'], 'second.png', { type: 'image/png' })] } })
  expect(revoke).toHaveBeenCalledWith('blob:first')
  expect(within(dialog).getByRole('img')).toHaveAttribute('src', 'blob:second')
  fireEvent.click(within(dialog).getByRole('button', { name: '선택 취소' }))
  expect(revoke).toHaveBeenCalledWith('blob:second')
  expect(within(dialog).queryByRole('img')).not.toBeInTheDocument()
  fireEvent.change(input, { target: { files: [new File(['c'], 'third.png', { type: 'image/png' })] } })
  fireEvent.click(within(dialog).getByRole('button', { name: '취소' }))
  expect(revoke).toHaveBeenCalledWith('blob:third')
})

test('생성 모달은 이름과 도메인만으로 예시를 저장한다', () => {
  render(<SiteFormGuide />)
  fireEvent.click(screen.getByRole('button', { name: '사이트 생성' }))
  const dialog = screen.getByRole('dialog', { name: '사이트 생성' })
  fireEvent.change(within(dialog).getByLabelText(/사이트 이름/), { target: { value: '새 사이트' } })
  fireEvent.change(within(dialog).getByLabelText(/도메인/), { target: { value: 'example.com' } })
  fireEvent.click(within(dialog).getByRole('button', { name: '저장' }))
  expect(screen.getByRole('status')).toHaveTextContent('새 사이트 생성 예시를 저장했습니다.')
})
