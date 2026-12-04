import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { AccountRoleManagement } from './AccountRoleManagement'

const accounts = Array.from({ length: 6 }, (_, index) => ({ id: `a${index}`, name: `계정${index}`, username: `user${index}` }))
const sites = Array.from({ length: 6 }, (_, index) => ({ id: `s${index}`, name: `사이트${index}`, domain: `site${index}.example.com` }))
const memberships = [{ accountId: 'a0', siteId: 's0' }, { accountId: 'a5', siteId: 's0' }, { accountId: 'a1', siteId: 's1' }]
afterEach(cleanup)

test('사이트 회원만 조회하고 중복을 막아 권한을 부여한다', () => {
  render(<AccountRoleManagement accounts={accounts} sites={sites} memberships={memberships} initialMappings={[{ accountId: 'a0', siteId: 's0' }]} />)
  fireEvent.click(screen.getByRole('button', { name: '+ 권한 부여' }))
  const dialog = screen.getByRole('dialog', { name: '사이트 관리자 권한 부여' })
  expect(within(dialog).getByText('사이트를 먼저 선택해 주세요.')).toBeInTheDocument()
  fireEvent.click(within(dialog).getByRole('button', { name: /사이트0/ }))
  const accountPicker = within(dialog).getByRole('region', { name: '계정 선택' })
  expect(within(accountPicker).queryByRole('button', { name: /계정1/ })).not.toBeInTheDocument()
  fireEvent.click(within(accountPicker).getByRole('button', { name: /계정0/ }))
  expect(within(dialog).getByRole('alert')).toHaveTextContent('이미 해당 사이트')
  expect(within(dialog).getByRole('button', { name: '권한 부여' })).toBeDisabled()
  fireEvent.change(within(accountPicker).getByRole('searchbox', { name: '계정 검색' }), { target: { value: 'user5' } })
  fireEvent.submit(within(accountPicker).getByRole('search', { name: '계정 검색' }))
  fireEvent.click(within(accountPicker).getByRole('button', { name: /계정5/ }))
  fireEvent.click(within(dialog).getByRole('button', { name: '권한 부여' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByText('계정5 계정에 사이트0 관리자 권한을 부여했습니다.')).toBeInTheDocument()
})

test('사이트를 전환하면 회원 선택이 초기화되고 새 사이트의 회원만 나타난다', () => {
  render(<AccountRoleManagement accounts={accounts} sites={sites} memberships={memberships} />)
  fireEvent.click(screen.getByRole('button', { name: '+ 권한 부여' }))
  const dialog = screen.getByRole('dialog', { name: '사이트 관리자 권한 부여' })
  fireEvent.click(within(dialog).getByRole('button', { name: /사이트0/ }))
  fireEvent.click(within(dialog).getByRole('button', { name: /계정5/ }))
  fireEvent.click(within(dialog).getByRole('button', { name: /사이트1/ }))
  const accountsPicker = within(dialog).getByRole('region', { name: '계정 선택' })
  expect(within(accountsPicker).getByRole('button', { name: /계정1/ })).toBeInTheDocument()
  expect(within(accountsPicker).queryByRole('button', { name: /계정5/ })).not.toBeInTheDocument()
  expect(within(dialog).getByRole('button', { name: '권한 부여' })).toBeDisabled()
})

test('사이트 페이지를 이동하고 회원이 없는 경우 빈 상태를 표시한다', () => {
  render(<AccountRoleManagement accounts={accounts} sites={sites} memberships={memberships} />)
  fireEvent.click(screen.getByRole('button', { name: '+ 권한 부여' }))
  const sitePicker = screen.getByRole('region', { name: '사이트 선택' })
  fireEvent.click(within(sitePicker).getByRole('button', { name: '다음 페이지' }))
  fireEvent.click(within(sitePicker).getByRole('button', { name: /사이트4/ }))
  expect(within(screen.getByRole('region', { name: '계정 선택' })).getByText('이 사이트에 가입된 회원이 없습니다.')).toBeInTheDocument()
})
