import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { CategoryHomePreview } from './CategoryHomePreview'
import type { CategoryNode } from './CategoryMenuTree'

afterEach(cleanup)
const node = (id: string, order: number, siteExposed = true): CategoryNode => ({ id, name: id, type: 'BOARD', parentId: 'group', children: [], exposed: true, siteExposed, siteExposedOrder: order, sequence: order, description: null, url: '#' })

test('메인 노출 항목을 순서대로 표시하고 이동과 되돌리기를 제공한다', () => {
  const group: CategoryNode = { ...node('group', 0), parentId: null, children: [node('두번째', 2), node('첫번째', 1), node('비노출', 3, false)] }
  render(<CategoryHomePreview siteName="사이트" categories={[group]} />)
  const preview = screen.getByText('카테고리 바로가기').parentElement!
  expect(within(preview).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['01첫번째↗', '02두번째↗'])
  fireEvent.click(screen.getByRole('button', { name: '두번째 위로 이동' }))
  expect(within(preview).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['01두번째↗', '02첫번째↗'])
  fireEvent.click(screen.getByRole('button', { name: '순서 되돌리기' }))
  expect(within(preview).getAllByRole('listitem')[0]).toHaveTextContent('첫번째')
  expect(screen.getByText(/실제 사이트에 적용되지 않습니다/)).toBeInTheDocument()
})

test('비노출 카테고리와 비노출 부모의 자식은 메인 미리보기에서 제외한다', () => {
  const hiddenGroup: CategoryNode = { ...node('숨긴 그룹', 0), parentId: null, exposed: false, children: [node('숨긴 그룹의 자식', 0)] }
  const visibleGroup: CategoryNode = { ...node('공개 그룹', 0), parentId: null, children: [{ ...node('숨긴 항목', 0), exposed: false }, node('공개 항목', 1)] }
  render(<CategoryHomePreview siteName="사이트" categories={[hiddenGroup, visibleGroup]} />)
  expect(screen.queryByText('숨긴 그룹의 자식')).not.toBeInTheDocument()
  expect(screen.queryByText('숨긴 항목')).not.toBeInTheDocument()
  expect(screen.getAllByText('공개 항목')).toHaveLength(2)
})
