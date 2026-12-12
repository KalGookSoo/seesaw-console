import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { SystemStatus } from './SystemStatus'

afterEach(cleanup)
const service = { id: 'api', name: '콘텐츠 API', description: '콘텐츠를 전달합니다.' }

test.each([
  ['normal', '모든 서비스가 정상입니다.', '정상'],
  ['slow', '1개 서비스의 응답이 느립니다.', '지연'],
  ['down', '1개 서비스가 중단되었습니다.', '중단'],
] as const)('%s 상태를 문구로 알린다', (state, summary, label) => {
  render(<SystemStatus services={[{ ...service, state }]} checkedAt="오전 9:30" onRefresh={() => {}} />)
  expect(screen.getByRole('status')).toHaveTextContent(summary)
  expect(screen.getByText(label)).toBeInTheDocument()
})

test('확인하지 못하면 이전 상태 대신 오류를 보여 주고 다시 확인할 수 있다', () => {
  const onRefresh = vi.fn()
  render(<SystemStatus services={[{ ...service, state: 'normal' }]} checkedAt="" error="연결을 확인해 주세요." onRefresh={onRefresh} />)
  expect(screen.queryByText('콘텐츠 API')).not.toBeInTheDocument()
  expect(screen.getByText('연결을 확인해 주세요.')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '다시 확인' }))
  expect(onRefresh).toHaveBeenCalledOnce()
})
