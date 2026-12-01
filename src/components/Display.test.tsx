import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Heading, Image, Meter, Progress, Spinner, TextLink } from './Display'

afterEach(cleanup)

test('진행 및 측정 상태를 접근 가능한 이름과 값으로 제공한다', () => {
  render(<><Spinner label="데이터 불러오는 중" /><Progress label="업로드" value={40} /><Meter label="사용량" min={0} max={100} value={60} /></>)
  expect(screen.getByRole('status', { name: '데이터 불러오는 중' })).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: '업로드' })).toHaveValue(40)
  expect(screen.getByRole('meter', { name: '사용량' })).toHaveValue(60)
})

test('제목 계층과 이미지 대체 텍스트, 링크 주소를 유지한다', () => {
  render(<><Heading level={3}>항목</Heading><Image src="/example.png" alt="사이트 로고" /><TextLink href="/sites">사이트</TextLink></>)
  expect(screen.getByRole('heading', { name: '항목', level: 3 })).toBeInTheDocument()
  expect(screen.getByRole('img', { name: '사이트 로고' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '사이트' })).toHaveAttribute('href', '/sites')
})

test('원형 사용량은 시각적 값과 접근 가능한 값을 함께 제공한다', async () => {
  const { CircularMeter } = await import('./Display')
  render(<CircularMeter label="저장 공간" value={40} max={100} />)
  const meter = screen.getByRole('meter', { name: '저장 공간' })
  expect(meter).toHaveAttribute('aria-valuenow', '40')
  expect(meter).toHaveAttribute('aria-valuetext', '40% 사용 중')
})
