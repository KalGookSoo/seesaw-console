import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { Card, CardBody } from './Card'
import { CardGuide } from './CardGuide'

afterEach(cleanup)

test('카드가 콘텐츠와 전달된 속성을 유지한다', () => {
  render(<Card variant="outlined" aria-label="정보 카드"><CardBody>내용</CardBody></Card>)
  const card = screen.getByRole('article', { name: '정보 카드' })
  expect(card).toHaveClass('card--outlined')
  expect(card).toHaveTextContent('내용')
})

test('카드 안의 링크와 버튼이 독립적으로 동작한다', () => {
  render(<MemoryRouter><CardGuide /></MemoryRouter>)
  expect(screen.getByRole('link', { name: /디자인 토큰 보기/ })).toHaveAttribute('href', '/style-guide/foundation')
  const button = screen.getByRole('button', { name: '저장하기' })
  fireEvent.click(button)
  expect(screen.getByRole('button', { name: '저장됨' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('status')).toHaveTextContent('즐겨찾기에 저장했습니다.')
})
