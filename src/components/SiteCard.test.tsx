import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { SiteCard } from './SiteCard'

afterEach(cleanup)

test('사이트 정보와 허용된 동작을 표시하고 선택을 전달한다', () => {
  const select = vi.fn()
  const edit = vi.fn()
  render(<SiteCard name="독서 모임" domain="reading.example.com" role="사이트 관리자" onSelect={select} onEdit={edit} />)
  expect(screen.getByRole('heading', { name: '독서 모임' })).toBeInTheDocument()
  expect(screen.getByText('reading.example.com')).toBeInTheDocument()
  expect(screen.getByText('사이트 관리자')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '독서 모임 선택' }))
  fireEvent.click(screen.getByRole('button', { name: '독서 모임 수정' }))
  expect(select).toHaveBeenCalledOnce()
  expect(edit).toHaveBeenCalledOnce()
  expect(screen.queryByRole('button', { name: '독서 모임 삭제' })).not.toBeInTheDocument()
})

test('선택 중에는 모든 동작을 비활성화한다', () => {
  render(<SiteCard name="사이트" role="관리자" onSelect={() => {}} onDelete={() => {}} selecting />)
  expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true')
  expect(screen.getByRole('button', { name: '사이트 선택 중' })).toBeDisabled()
  expect(screen.getByRole('button', { name: '사이트 삭제' })).toBeDisabled()
})

test('삭제가 허용되면 별도 동작으로 전달한다', () => {
  const select = vi.fn()
  const remove = vi.fn()
  render(<SiteCard name="독서 모임" role="관리자" onSelect={select} onDelete={remove} />)
  fireEvent.click(screen.getByRole('button', { name: '독서 모임 삭제' }))
  expect(remove).toHaveBeenCalledOnce()
  expect(select).not.toHaveBeenCalled()
})

test('상세 정보는 클릭으로 열리고 제공된 값만 표시한다', () => {
  render(<SiteCard name="독서 모임" role="관리자" onSelect={() => {}} description="함께 책을 읽습니다." tags="독서, 모임" searchEngineExposed={false} />)
  fireEvent.click(screen.getByRole('button', { name: '독서 모임 상세 정보' }))
  const popup = screen.getByRole('dialog', { name: '독서 모임 상세 정보' })
  expect(popup).toHaveTextContent('함께 책을 읽습니다.')
  expect(popup).toHaveTextContent('독서, 모임')
  expect(popup).toHaveTextContent('비허용')
  expect(popup).not.toHaveTextContent('연락처')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog', { name: '독서 모임 상세 정보' })).not.toBeInTheDocument()
})

test('전역 사이트 카드의 메뉴에서 상세 화면을 열 수 있다', () => {
  const details = vi.fn()
  const select = vi.fn()
  const edit = vi.fn()
  render(<SiteCard name="리뷰" role="최고관리자" onSelect={select} onDetails={details} onEdit={edit} />)
  fireEvent.click(screen.getByRole('button', { name: '리뷰 메뉴 열기' }))
  expect(screen.queryByRole('button', { name: '리뷰 선택' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /워크스페이스 이동$/ })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: '정보 수정' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /상세 정보/ }))
  expect(details).toHaveBeenCalledOnce()
  expect(select).not.toHaveBeenCalled()
})

test('전역 사이트 카드를 누르면 워크스페이스로 이동한다', () => {
  const select = vi.fn()
  render(<SiteCard name="리뷰" role="최고관리자" onSelect={select} onDetails={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: '리뷰 워크스페이스로 이동' }))
  expect(select).toHaveBeenCalled()
})
