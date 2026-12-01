import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import App from './App'

test('홈 화면을 렌더링한다', () => {
  render(<MemoryRouter><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: 'Seesaw Console' })).toBeInTheDocument()
})

test('스타일 가이드의 토큰과 단계별 영역을 보여준다', () => {
  render(<MemoryRouter initialEntries={['/style-guide']}><App /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: '스타일 가이드' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '디자인 토큰' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '반응형 그리드' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Atoms' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Pages' })).toBeInTheDocument()
})
