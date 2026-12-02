import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { AccountRoleManagement } from './AccountRoleManagement'

const accounts = Array.from({ length: 6 }, (_, index) => ({ id: `a${index}`, name: `계정${index}`, username: `user${index}` }))
const sites = Array.from({ length: 6 }, (_, index) => ({ id: `s${index}`, name: `사이트${index}`, domain: `site${index}.example.com` }))
afterEach(cleanup)

test('계정과 사이트를 독립적으로 검색하고 중복을 막아 권한을 부여한다', () => {
  render(<AccountRoleManagement accounts={accounts} sites={sites} initialMappings={[{ accountId: 'a0', siteId: 's0' }]} />)
  fireEvent.click(screen.getByRole('button', { name: '+ 권한 부여' }))
  const dialog = screen.getByRole('dialog', { name: '사이트 관리자 권한 부여' })
  const accountPicker = within(dialog).getByRole('region', { name: '계정 선택' })
  const sitePicker = within(dialog).getByRole('region', { name: '사이트 선택' })
  fireEvent.click(within(accountPicker).getByRole('button', { name: /계정0/ }))
  fireEvent.click(within(sitePicker).getByRole('button', { name: /사이트0/ }))
  expect(within(dialog).getByRole('alert')).toHaveTextContent('이미 해당 사이트')
  expect(within(dialog).getByRole('button', { name: '권한 부여' })).toBeDisabled()
  fireEvent.change(within(accountPicker).getByRole('searchbox', { name: '계정 검색' }), { target: { value: 'user5' } })
  fireEvent.submit(within(accountPicker).getByRole('search', { name: '계정 검색' }))
  fireEvent.click(within(accountPicker).getByRole('button', { name: /계정5/ }))
  fireEvent.click(within(dialog).getByRole('button', { name: '권한 부여' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByText('계정5 계정에 사이트0 관리자 권한을 부여했습니다.')).toBeInTheDocument()
})

test('계정과 사이트 페이지를 각각 이동한다', () => {
  render(<AccountRoleManagement accounts={accounts} sites={sites} />)
  fireEvent.click(screen.getByRole('button', { name: '+ 권한 부여' }))
  const accountPicker = screen.getByRole('region', { name: '계정 선택' })
  const sitePicker = screen.getByRole('region', { name: '사이트 선택' })
  fireEvent.click(within(accountPicker).getByRole('button', { name: '다음 페이지' }))
  expect(within(accountPicker).getByRole('button', { name: /계정4/ })).toBeInTheDocument()
  expect(within(sitePicker).getByRole('button', { name: /사이트0/ })).toBeInTheDocument()
})
