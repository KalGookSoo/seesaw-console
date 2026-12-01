import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { Breadcrumb } from './Breadcrumb'

afterEach(cleanup)

test('상위 경로는 링크이고 현재 페이지는 링크가 아닌 현재 위치로 표시한다', () => {
  render(<MemoryRouter><Breadcrumb items={[{ label: '홈', to: '/' }, { label: '사이트', to: '/sites' }]} current="설정" /></MemoryRouter>)
  const nav = screen.getByRole('navigation', { name: '현재 위치' })
  expect(within(nav).getByRole('link', { name: '홈' })).toHaveAttribute('href', '/')
  expect(within(nav).getByRole('link', { name: '사이트' })).toHaveAttribute('href', '/sites')
  expect(within(nav).getByText('설정')).toHaveAttribute('aria-current', 'page')
  expect(within(nav).queryByRole('link', { name: '설정' })).not.toBeInTheDocument()
  expect(within(nav).getAllByRole('listitem')).toHaveLength(3)
})

test('상위 경로가 없어도 현재 위치를 표시한다', () => {
  render(<MemoryRouter><Breadcrumb items={[]} current="홈" label="홈 위치" /></MemoryRouter>)
  expect(screen.getByRole('navigation', { name: '홈 위치' })).toHaveTextContent('홈')
  expect(screen.getByText('홈')).toHaveAttribute('aria-current', 'page')
})
