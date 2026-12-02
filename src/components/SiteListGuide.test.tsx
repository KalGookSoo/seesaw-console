import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { SiteListGuide } from './SiteListGuide'

afterEach(cleanup)

test('사이트 편집 버튼은 중복 모달 대신 사이트 폼 가이드로 이동한다', () => {
  render(<MemoryRouter initialEntries={['/list']}><Routes><Route path="/list" element={<SiteListGuide />} /><Route path="/style-guide/organisms/site-form" element={<p>사이트 폼 예시</p>} /></Routes></MemoryRouter>)
  const list = screen.getAllByRole('region', { name: '할당된 사이트 선택' })[0]
  fireEvent.click(within(list).getByRole('button', { name: '대전 독서모임 수정' }))
  expect(screen.getByText('사이트 폼 예시')).toBeInTheDocument()
  expect(screen.queryByRole('dialog', { name: '사이트 정보 수정' })).not.toBeInTheDocument()
})
