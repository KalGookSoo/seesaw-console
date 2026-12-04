import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { AccountSites } from './AccountSites'
import { SiteAdministrators } from './SiteAdministrators'
import { AccountSitesGuide, SiteAdministratorsGuide } from './AccountRoleManagementGuide'

const account = { id: 'a1', name: '김서연', username: 'seoyeon' }
const site = { id: 's1', name: '독서모임', domain: 'reading.example.com' }
afterEach(cleanup)

test('계정에 연결된 사이트와 역할을 독립적으로 표시한다', () => {
  const assign = vi.fn()
  render(<AccountSites account={account} sites={[site]} mappings={[{ accountId: 'a1', siteId: 's1', role: 'ROLE_STAFF' }]} onAssignRole={assign} />)
  const region = screen.getByRole('region', { name: '김서연 계정의 연결 사이트' })
  expect(within(region).getByText('운영 스태프')).toBeInTheDocument()
  fireEvent.click(within(region).getByRole('button', { name: '독서모임 역할 부여' }))
  expect(assign).toHaveBeenCalledWith(site)
})

test('사이트 관리자 현황은 해당 사이트의 관리자와 추가 동작을 제공한다', () => {
  const add = vi.fn()
  render(<SiteAdministrators site={site} administrators={[account]} onAdd={add} />)
  expect(screen.getByRole('region', { name: '독서모임 관리자 현황' })).toHaveTextContent('김서연')
  fireEvent.click(screen.getByRole('button', { name: '+ 관리자 추가' }))
  expect(add).toHaveBeenCalledOnce()
})

test('계정 사이트 예시에서 중복 역할을 막고 다른 역할을 부여할 수 있다', () => {
  render(<AccountSitesGuide />)
  fireEvent.click(screen.getByRole('button', { name: '대전 독서모임 역할 부여' }))
  const dialog = screen.getByRole('dialog', { name: '역할 부여' })
  fireEvent.click(within(dialog).getByRole('radio', { name: /사이트 관리자/ }))
  expect(within(dialog).getByRole('button', { name: '역할 부여' })).toBeDisabled()
  fireEvent.click(within(dialog).getByRole('radio', { name: /운영 스태프/ }))
  fireEvent.click(within(dialog).getByRole('button', { name: '역할 부여' }))
  expect(within(screen.getByText('대전 독서모임').closest('li')!).getByText('운영 스태프')).toBeInTheDocument()
})

test('사이트 관리자 예시에서 가입 회원만 추가할 수 있다', () => {
  render(<SiteAdministratorsGuide />)
  fireEvent.click(screen.getByRole('button', { name: '+ 관리자 추가' }))
  const dialog = screen.getByRole('dialog', { name: '사이트 관리자 추가' })
  expect(within(dialog).queryByRole('radio', { name: /김서연/ })).not.toBeInTheDocument()
  fireEvent.click(within(dialog).getByRole('radio', { name: /박지훈/ }))
  fireEvent.click(within(dialog).getByRole('button', { name: '관리자 추가' }))
  expect(screen.getByText('박지훈')).toBeInTheDocument()
})
