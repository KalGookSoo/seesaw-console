import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { OffcanvasGuide } from './OffcanvasGuide'

afterEach(cleanup)

test('패널을 Escape로 닫으면 포커스가 돌아간다', async () => {
  render(<MemoryRouter><OffcanvasGuide /></MemoryRouter>)
  const trigger = screen.getByRole('button', { name: '상세 정보 열기' })
  fireEvent.click(trigger)
  expect(screen.getByRole('dialog', { name: '작업 상세' })).toHaveAttribute('aria-modal', 'true')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog', { name: '작업 상세' })).not.toBeInTheDocument()
  await waitFor(() => expect(trigger).toHaveFocus())
})

test('아래쪽 패널에서 값을 저장한다', () => {
  render(<MemoryRouter><OffcanvasGuide /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: '이름 설정' }))
  const panel = screen.getByRole('dialog', { name: '표시 이름 설정' })
  fireEvent.change(within(panel).getByLabelText(/표시 이름/), { target: { value: '새 이름' } })
  fireEvent.click(within(panel).getByRole('button', { name: '저장' }))
  expect(screen.queryByRole('dialog', { name: '표시 이름 설정' })).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('새 이름')
})
