import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { BlockErrorBoundary } from './BlockErrorBoundary'

afterEach(cleanup)

function Broken(): never { throw new Error('편집기 오류') }

test('블록 하나가 오류를 내도 그 자리에만 안내하고 나머지는 그대로 보인다', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  render(<div><BlockErrorBoundary><Broken /></BlockErrorBoundary><p>다른 블록</p></div>)
  expect(screen.getByRole('alert')).toHaveTextContent('편집기 오류')
  expect(screen.getByText('다른 블록')).toBeInTheDocument()
})
