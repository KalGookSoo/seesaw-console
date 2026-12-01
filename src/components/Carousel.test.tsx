import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Carousel } from './Carousel'

const slides = [{ id: 'a', label: '첫 번째', content: <p>첫 내용</p> }, { id: 'b', label: '두 번째', content: <p>둘 내용</p> }, { id: 'c', label: '세 번째', content: <p>셋 내용</p> }]
afterEach(cleanup)

test('이전·다음과 직접 선택으로 이동하고 끝에서는 비활성화한다', () => {
  render(<Carousel label="예시" slides={slides} />)
  const carousel = screen.getByRole('region', { name: '예시' })
  expect(within(carousel).getByRole('button', { name: '이전 슬라이드' })).toBeDisabled()
  fireEvent.click(within(carousel).getByRole('button', { name: '다음 슬라이드' }))
  expect(within(carousel).getByText('둘 내용')).toBeInTheDocument()
  fireEvent.click(within(carousel).getByRole('button', { name: '3번: 세 번째' }))
  expect(within(carousel).getByRole('button', { name: '다음 슬라이드' })).toBeDisabled()
  expect(within(carousel).getByRole('button', { name: '3번: 세 번째' })).toHaveAttribute('aria-current', 'true')
})

test('캐러셀에 포커스했을 때 방향키로 이동한다', () => {
  render(<Carousel label="예시" slides={slides} />)
  const carousel = screen.getByRole('region', { name: '예시' })
  fireEvent.keyDown(carousel, { key: 'ArrowRight' })
  expect(within(carousel).getByText('둘 내용')).toBeInTheDocument()
  fireEvent.keyDown(carousel, { key: 'ArrowLeft' })
  expect(within(carousel).getByText('첫 내용')).toBeInTheDocument()
})

test('항목이 없으면 표시하지 않고 하나면 탐색 버튼을 표시하지 않는다', () => {
  const { rerender } = render(<Carousel label="예시" slides={[]} />)
  expect(screen.queryByRole('region', { name: '예시' })).not.toBeInTheDocument()
  rerender(<Carousel label="예시" slides={slides.slice(0, 1)} />)
  expect(screen.queryByRole('button', { name: '다음 슬라이드' })).not.toBeInTheDocument()
})
