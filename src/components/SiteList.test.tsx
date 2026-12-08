import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteList } from './SiteList'

const sites = [
  { id: 'one', name: '독서 모임', role: '관리자', domain: 'reading.example.com', tags: '책, 독서', canEdit: true },
  { id: 'two', name: '마을 기록', role: '운영자', domain: 'archive.example.com' }
]
afterEach(cleanup)

test('공통 사이트 카드로 표시하고 검색 결과와 선택을 연결한다', () => {
  const select = vi.fn()
  const edit = vi.fn()
  render(<SiteList variant="admin" sites={sites} onSelect={select} onEdit={edit} />)
  fireEvent.change(screen.getByRole('searchbox', { name: '사이트 검색' }), { target: { value: '독서' } })
  fireEvent.submit(screen.getByRole('search', { name: '사이트 검색' }))
  expect(screen.getByRole('status')).toHaveTextContent('검색 결과 1개')
  expect(screen.queryByRole('heading', { name: '마을 기록' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '독서 모임 선택' }))
  fireEvent.click(screen.getByRole('button', { name: '독서 모임 수정' }))
  expect(select).toHaveBeenCalledWith('one')
  expect(edit).toHaveBeenCalledWith('one')
})

test('검색 결과가 없거나 조회에 실패한 상태를 구분한다', () => {
  const retry = vi.fn()
  const { rerender } = render(<SiteList variant="admin" sites={sites} onSelect={() => {}} />)
  fireEvent.change(screen.getByRole('searchbox', { name: '사이트 검색' }), { target: { value: '없는 이름' } })
  fireEvent.submit(screen.getByRole('search', { name: '사이트 검색' }))
  expect(screen.getByText('검색 결과가 없습니다.')).toBeInTheDocument()
  rerender(<SiteList variant="admin" sites={[]} error="연결 오류" onSelect={() => {}} onRetry={retry} />)
  const alert = screen.getByText('사이트를 불러오지 못했습니다').closest<HTMLElement>('.alert')!
  expect(within(alert).getByText('연결 오류')).toBeInTheDocument()
  fireEvent.click(within(alert).getByRole('button', { name: '다시 시도' }))
  expect(retry).toHaveBeenCalledOnce()
})


test('할당된 사이트 선택 화면은 사이트 추가와 각 사이트의 편집을 제공한다', () => {
  const select = vi.fn()
  const edit = vi.fn()
  render(<SiteList variant="assigned" sites={sites} onSelect={select} onEdit={edit} onDelete={() => {}} onCreate={() => {}} />)
  expect(screen.getByRole('button', { name: '+ 사이트 추가' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /삭제/ })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '독서 모임 선택' }))
  expect(select).toHaveBeenCalledWith('one')
  fireEvent.click(screen.getByRole('button', { name: '독서 모임 수정' }))
  expect(edit).toHaveBeenCalledWith('one')
  expect(screen.queryByRole('button', { name: '마을 기록 수정' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '사이트 편집' })).not.toBeInTheDocument()
  expect(select).toHaveBeenCalledOnce()
})
