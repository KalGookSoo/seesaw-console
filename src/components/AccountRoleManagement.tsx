import { useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { Pagination } from './Pagination'
import { SearchField } from './SearchField'

type Account = Readonly<{ id: string; name: string; username: string }>
type Site = Readonly<{ id: string; name: string; domain: string }>
type Membership = Readonly<{ accountId: string; siteId: string }>
type Role = 'ROLE_MANAGER' | 'ROLE_STAFF'
type Mapping = Membership & Readonly<{ role: Role }>
type Props = Readonly<{ accounts: readonly Account[]; sites: readonly Site[]; memberships: readonly Membership[]; initialMappings?: readonly Mapping[] }>
const PAGE_SIZE = 4
const roleNames: Record<Role, string> = { ROLE_MANAGER: '사이트 관리자', ROLE_STAFF: '운영 스태프' }

function Picker<T extends { id: string; name: string }>({ label, items, detail, selected, onSelect }: Readonly<{ label: string; items: readonly T[]; detail: (item: T) => string; selected: string; onSelect: (id: string) => void }>) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const filtered = items.filter((item) => `${item.name} ${detail(item)}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  const pages = Math.ceil(filtered.length / PAGE_SIZE)
  const currentPage = Math.min(page, Math.max(1, pages))
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  return <section className="role-picker" aria-label={`${label} 선택`}><SearchField label={`${label} 검색`} placeholder={`${label} 이름 검색`} onSearch={(value) => { setQuery(value); setPage(1) }} /><p className="role-picker-count" role="status">검색 결과 {filtered.length}개</p>{visible.length ? <div className="role-picker-list">{visible.map((item) => <button type="button" key={item.id} className="role-picker-item" aria-pressed={selected === item.id} onClick={() => onSelect(item.id)}><span><strong>{item.name}</strong><small>{detail(item)}</small></span>{selected === item.id && <span aria-hidden="true">✓</span>}</button>)}</div> : <p className="role-picker-empty">{items.length === 0 ? `연결된 ${label}이 없습니다.` : '검색 결과가 없습니다.'}</p>}{pages > 1 && <Pagination label={`${label} 페이지 탐색`} page={currentPage} totalPages={pages} onPageChange={setPage} />}</section>
}

export function AccountRoleManagement({ accounts, sites, memberships, initialMappings = [] }: Props) {
  const [mode, setMode] = useState<'site' | 'account'>('site')
  const [mappings, setMappings] = useState<readonly Mapping[]>(initialMappings)
  const [siteId, setSiteId] = useState('')
  const [accountId, setAccountId] = useState('')
  const [open, setOpen] = useState(false)
  const [role, setRole] = useState<Role | ''>('')
  const [message, setMessage] = useState('')
  const site = sites.find((item) => item.id === siteId)
  const account = accounts.find((item) => item.id === accountId)
  const availableAccounts = accounts.filter((item) => memberships.some((member) => member.siteId === siteId && member.accountId === item.id))
  const availableSites = sites.filter((item) => memberships.some((member) => member.accountId === accountId && member.siteId === item.id))
  const assigned = mappings.filter((item) => item.siteId === siteId && item.accountId === accountId)
  const duplicate = role !== '' && assigned.some((item) => item.role === role)
  const ready = Boolean(site && account)

  function changeMode(next: 'site' | 'account') { setMode(next); setSiteId(''); setAccountId(''); setMessage('') }
  function openDialog() { setRole(''); setOpen(true) }
  return <section className="role-management" aria-label="계정과 사이트 역할 관리">
    <div className="role-management-heading"><div><span>ACCESS MANAGEMENT</span><h4>계정·사이트 역할 관리</h4><p>사이트 또는 계정을 기준으로 가입 관계를 선택하고 역할을 부여합니다.</p></div><Badge>예시 데이터</Badge></div>
    <div className="role-mode" role="group" aria-label="조회 기준"><button type="button" aria-pressed={mode === 'site'} onClick={() => changeMode('site')}>사이트 기준</button><button type="button" aria-pressed={mode === 'account'} onClick={() => changeMode('account')}>계정 기준</button></div>
    <div className="role-picker-grid role-flow">
      {mode === 'site' ? <><div><h5>01 · 사이트 선택</h5><Picker key="sites" label="사이트" items={sites} detail={(item) => item.domain} selected={siteId} onSelect={(id) => { setSiteId(id); setAccountId(''); setMessage('') }} /></div><div><h5>02 · 회원 선택</h5>{site ? <Picker key={siteId} label="회원" items={availableAccounts} detail={(item) => item.username} selected={accountId} onSelect={(id) => { setAccountId(id); setMessage('') }} /> : <p className="role-flow-empty">사이트를 먼저 선택하세요.</p>}</div></> : <><div><h5>01 · 계정 선택</h5><Picker key="accounts" label="계정" items={accounts} detail={(item) => item.username} selected={accountId} onSelect={(id) => { setAccountId(id); setSiteId(''); setMessage('') }} /></div><div><h5>02 · 가입 사이트 선택</h5>{account ? <Picker key={accountId} label="가입 사이트" items={availableSites} detail={(item) => item.domain} selected={siteId} onSelect={(id) => { setSiteId(id); setMessage('') }} /> : <p className="role-flow-empty">계정을 먼저 선택하세요.</p>}</div></>}
    </div>
    <div className="role-assignment"><div><span className="role-assignment-label">선택한 대상</span><strong>{ready ? `${site!.name} · ${account!.name}` : '사이트와 계정을 선택하세요'}</strong><p>{ready ? `${account!.username} · ${site!.domain}` : '선택한 사이트에 가입된 계정만 연결할 수 있습니다.'}</p></div><Button size="small" disabled={!ready} onClick={openDialog}>+ 역할 부여</Button></div>
    {ready && <div className="role-current"><span>현재 사이트 역할</span><Badge>일반 회원</Badge>{assigned.map((item) => <Badge variant="primary" key={item.role}>{roleNames[item.role]}</Badge>)}{assigned.length === 0 && <small>추가된 운영 역할이 없습니다.</small>}</div>}
    <p className="role-management-count" role="status">{message}</p>
    <Modal open={open} onOpenChange={setOpen}><ModalContent className="role-management-modal" size="medium"><ModalTitle>역할 부여</ModalTitle><ModalDescription>{site?.name}에 가입한 {account?.name} 계정의 역할을 선택하세요. 예시 데이터에만 반영됩니다.</ModalDescription><div className="role-modal-body"><fieldset className="role-options"><legend>부여할 역할</legend>{(['ROLE_MANAGER', 'ROLE_STAFF'] as const).map((option) => <label className="role-option" key={option}><input type="radio" name="role-assignment" value={option} checked={role === option} onChange={() => setRole(option)} /><span><strong>{roleNames[option]}</strong><small>{option === 'ROLE_MANAGER' ? '선택한 사이트를 관리합니다.' : '선택한 사이트의 운영 업무를 수행합니다.'}</small></span>{assigned.some((item) => item.role === option) && <Badge>이미 부여됨</Badge>}</label>)}</fieldset>{duplicate && <p className="role-duplicate" role="alert">이미 이 사이트에 부여된 역할입니다. 다른 역할을 선택하세요.</p>}<p className="role-policy-note">일반 회원 역할은 유지됩니다. 부여 가능 여부는 실제 서버 정책에 따라 검증합니다.</p></div><div className="role-modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><Button size="small" disabled={!ready || !role || duplicate} onClick={() => { if (!site || !account || !role || duplicate) return; setMappings((current) => [...current, { accountId, siteId, role }]); setMessage(`${account.name} 계정에 ${site.name} ${roleNames[role]} 역할을 부여했습니다.`); setOpen(false) }}>역할 부여</Button></div></ModalContent></Modal>
  </section>
}
