import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { ListGroupGuide } from './ListGroupGuide'

afterEach(cleanup)

test('목록에 실제 탐색 링크가 제공된다', () => {
  render(<MemoryRouter><ListGroupGuide /></MemoryRouter>)
  const list = screen.getByRole('list', { name: '탐색 목록' })
  expect(within(list).getByRole('link', { name: /디자인 토큰/ })).toHaveAttribute('href', '/style-guide/foundation')
  expect(within(list).getAllByRole('listitem')).toHaveLength(2)
})

test('체크박스를 독립적으로 선택하고 상태가 갱신된다', () => {
  render(<MemoryRouter><ListGroupGuide /></MemoryRouter>)
  const checkbox = screen.getByRole('checkbox', { name: /새로운 소식/ })
  expect(checkbox).not.toBeChecked()
  fireEvent.click(checkbox)
  expect(checkbox).toBeChecked()
  expect(screen.getByRole('status')).toHaveTextContent('선택한 항목: 2개')
})
