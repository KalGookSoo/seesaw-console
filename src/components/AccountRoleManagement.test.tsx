import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { AccountRoleManagement } from './AccountRoleManagement'

const accounts = [{ id: 'a0', name: '계정0', username: 'user0' }, { id: 'a1', name: '계정1', username: 'user1' }]
const sites = [{ id: 's0', name: '사이트0', domain: 'site0.example.com' }, { id: 's1', name: '사이트1', domain: 'site1.example.com' }]
const memberships = [{ accountId: 'a0', siteId: 's0' }, { accountId: 'a0', siteId: 's1' }, { accountId: 'a1', siteId: 's1' }]
afterEach(cleanup)

test('사이트 기준으로 가입 회원을 선택하고 지정한 역할을 부여한다', () => {
  render(<AccountRoleManagement accounts={accounts} sites={sites} memberships={memberships} />)
  fireEvent.click(within(screen.getByRole('region', { name: '사이트 선택' })).getByRole('button', { name: /사이트0/ }))
  const members = screen.getByRole('region', { name: '회원 선택' })
  expect(within(members).queryByRole('button', { name: /계정1/ })).not.toBeInTheDocument()
  fireEvent.click(within(members).getByRole('button', { name: /계정0/ }))
  fireEvent.click(screen.getByRole('button', { name: '+ 역할 부여' }))
  const dialog = screen.getByRole('dialog', { name: '역할 부여' })
  fireEvent.click(within(dialog).getByRole('radio', { name: /운영 스태프/ }))
  fireEvent.click(within(dialog).getByRole('button', { name: '역할 부여' }))
  expect(screen.getByText('계정0 계정에 사이트0 운영 스태프 역할을 부여했습니다.')).toBeInTheDocument()
  expect(screen.getByText('일반 회원')).toBeInTheDocument()
  expect(screen.getByText('운영 스태프')).toBeInTheDocument()
})

test('계정 기준에서는 가입한 사이트만 검색하고 중복 역할을 막는다', () => {
  render(<AccountRoleManagement accounts={accounts} sites={sites} memberships={memberships} initialMappings={[{ accountId: 'a1', siteId: 's1', role: 'ROLE_MANAGER' }]} />)
  fireEvent.click(screen.getByRole('button', { name: '계정 기준' }))
  fireEvent.click(within(screen.getByRole('region', { name: '계정 선택' })).getByRole('button', { name: /계정1/ }))
  const joined = screen.getByRole('region', { name: '가입 사이트 선택' })
  expect(within(joined).queryByRole('button', { name: /사이트0/ })).not.toBeInTheDocument()
  fireEvent.click(within(joined).getByRole('button', { name: /사이트1/ }))
  fireEvent.click(screen.getByRole('button', { name: '+ 역할 부여' }))
  const dialog = screen.getByRole('dialog', { name: '역할 부여' })
  fireEvent.click(within(dialog).getByRole('radio', { name: /사이트 관리자/ }))
  expect(within(dialog).getByRole('alert')).toHaveTextContent('이미 이 사이트에 부여된 역할')
  expect(within(dialog).getByRole('button', { name: '역할 부여' })).toBeDisabled()
  fireEvent.click(within(dialog).getByRole('radio', { name: /운영 스태프/ }))
  expect(within(dialog).getByRole('button', { name: '역할 부여' })).toBeEnabled()
})

test('기준을 변경하면 이전 대상이 초기화된다', () => {
  render(<AccountRoleManagement accounts={accounts} sites={sites} memberships={memberships} />)
  fireEvent.click(within(screen.getByRole('region', { name: '사이트 선택' })).getByRole('button', { name: /사이트0/ }))
  fireEvent.click(within(screen.getByRole('region', { name: '회원 선택' })).getByRole('button', { name: /계정0/ }))
  fireEvent.click(screen.getByRole('button', { name: '계정 기준' }))
  expect(screen.getByText('계정을 먼저 선택하세요.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '+ 역할 부여' })).toBeDisabled()
})
