import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { TooltipGuide } from './TooltipGuide'

beforeEach(() => { vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }) })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('키보드 포커스로 설명을 열고 Escape로 닫는다', async () => {
  render(<TooltipGuide />)
  const trigger = screen.getByRole('button', { name: '새로고침' })
  fireEvent.focus(trigger)
  const tooltip = await screen.findByRole('tooltip')
  expect(tooltip).toHaveTextContent('현재 페이지를 새로고침합니다')
  expect(trigger).toHaveAttribute('aria-describedby', tooltip.id)
  fireEvent.keyDown(document, { key: 'Escape' })
  await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument())
})

test('입력 요소는 레이블을 유지하며 포커스 시 설명을 제공한다', async () => {
  render(<TooltipGuide />)
  const input = screen.getByRole('textbox', { name: '사이트 이름' })
  fireEvent.focus(input)
  expect(await screen.findByRole('tooltip')).toHaveTextContent('관리 화면에서 사이트를 구분하는 이름입니다')
})
