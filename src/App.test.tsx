import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import App from './App'

test('홈 화면을 렌더링한다', () => {
  render(<MemoryRouter><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: /우리의 공간을/ })).toBeInTheDocument()
})

test('스타일 가이드에서 컴포넌트 상세로 이동할 수 있다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/atoms/button']}><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: '버튼', level: 2 })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '기본 버튼' })).toBeInTheDocument()
})

test('미구현 상세 페이지에 예정 상태를 표시한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/molecules/tooltip']}><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: '툴팁', level: 2 })).toBeInTheDocument()
  expect(screen.getByText('컴포넌트 추가 예정')).toBeInTheDocument()
})

test('상태와 콘텐츠는 별도 페이지로 표시한다', () => {
  render(<MemoryRouter initialEntries={['/style-guide/atoms/content']}><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: '텍스트와 콘텐츠', level: 2 })).toBeInTheDocument()
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
})
