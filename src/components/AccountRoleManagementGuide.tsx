import { useState } from 'react'
import { AccountSites } from './AccountSites'
import { SiteAdministrators } from './SiteAdministrators'
import { Button } from './Button'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { roleNames } from './roleTypes'
import type { Account, Site, SiteRole, RoleMapping } from './roleTypes'

const accounts: Account[] = [{ id: 'a1', name: '김서연', username: 'seoyeon' }, { id: 'a2', name: '박지훈', username: 'jihoon' }, { id: 'a3', name: '이민지', username: 'minji' }]
const sites: Site[] = [{ id: 's1', name: '대전 독서모임', domain: 'reading.example.com' }, { id: 's2', name: '마을 기록', domain: 'archive.example.com' }]
const memberships = [{ accountId: 'a1', siteId: 's1' }, { accountId: 'a1', siteId: 's2' }, { accountId: 'a2', siteId: 's1' }, { accountId: 'a3', siteId: 's1' }]
const initialMappings: RoleMapping[] = [{ accountId: 'a1', siteId: 's1', role: 'ROLE_MANAGER' }, { accountId: 'a1', siteId: 's2', role: 'ROLE_STAFF' }]

function RoleDialog({ account, site, mappings, onClose, onAssign }: { account: Account; site: Site; mappings: RoleMapping[]; onClose: () => void; onAssign: (role: SiteRole) => void }) {
  const [role, setRole] = useState<SiteRole | ''>('')
  const duplicate = role !== '' && mappings.some((item) => item.accountId === account.id && item.siteId === site.id && item.role === role)
  return <Modal open onOpenChange={(open) => { if (!open) onClose() }}><ModalContent size="medium"><ModalTitle>역할 부여</ModalTitle><ModalDescription>{site.name}에 가입한 {account.name} 계정의 역할을 선택하세요. 예시 데이터에만 반영됩니다.</ModalDescription><div className="role-modal-body"><fieldset className="role-options"><legend>부여할 역할</legend>{(['ROLE_MANAGER', 'ROLE_STAFF'] as const).map((option) => <label className="role-option" key={option}><input type="radio" name="role" checked={role === option} onChange={() => setRole(option)} /><span><strong>{roleNames[option]}</strong></span>{mappings.some((item) => item.accountId === account.id && item.siteId === site.id && item.role === option) && <small>이미 부여됨</small>}</label>)}</fieldset>{duplicate && <p className="role-duplicate" role="alert">이미 이 사이트에 부여된 역할입니다.</p>}<p className="role-policy-note">일반 회원 역할은 유지됩니다. 실제 부여 가능 여부는 서버에서 확인합니다.</p></div><div className="role-modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><Button size="small" disabled={!role || duplicate} onClick={() => { if (role && !duplicate) onAssign(role) }}>역할 부여</Button></div></ModalContent></Modal>
}

export function AccountSitesGuide() {
  const [mappings, setMappings] = useState(initialMappings)
  const [selected, setSelected] = useState<Site | null>(null)
  const account = accounts[0]
  const joined = sites.filter((site) => memberships.some((item) => item.accountId === account.id && item.siteId === site.id))
  return <div className="role-guide"><p>계정 관리 화면에 배치하는 연결 사이트 컴포넌트입니다. 아래는 예시 데이터입니다.</p><AccountSites account={account} sites={joined} mappings={mappings} onAssignRole={setSelected} />{selected && <RoleDialog account={account} site={selected} mappings={mappings} onClose={() => setSelected(null)} onAssign={(role) => { setMappings((current) => [...current, { accountId: account.id, siteId: selected.id, role }]); setSelected(null) }} />}</div>
}

export function SiteAdministratorsGuide() {
  const site = sites[0]
  const [mappings, setMappings] = useState(initialMappings)
  const [open, setOpen] = useState(false)
  const [accountId, setAccountId] = useState('')
  const admins = accounts.filter((account) => mappings.some((item) => item.siteId === site.id && item.accountId === account.id && item.role === 'ROLE_MANAGER'))
  const candidates = accounts.filter((account) => memberships.some((item) => item.siteId === site.id && item.accountId === account.id) && !admins.some((admin) => admin.id === account.id))
  return <div className="role-guide"><p>사이트 관리 화면에 배치하는 관리자 현황 컴포넌트입니다. 아래는 예시 데이터입니다.</p><SiteAdministrators site={site} administrators={admins} onAdd={() => { setAccountId(''); setOpen(true) }} /><Modal open={open} onOpenChange={setOpen}><ModalContent size="medium"><ModalTitle>사이트 관리자 추가</ModalTitle><ModalDescription>{site.name}에 가입한 회원 중 관리자를 선택합니다. 예시 데이터에만 반영됩니다.</ModalDescription><div className="role-modal-body">{candidates.length ? <fieldset className="role-options"><legend>가입 회원</legend>{candidates.map((account) => <label className="role-option" key={account.id}><input type="radio" name="administrator" checked={accountId === account.id} onChange={() => setAccountId(account.id)} /><span><strong>{account.name}</strong><small>{account.username}</small></span></label>)}</fieldset> : <p>추가할 수 있는 회원이 없습니다.</p>}<p className="role-policy-note">실제 부여 권한과 대상 여부는 서버에서 확인합니다.</p></div><div className="role-modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><Button size="small" disabled={!accountId} onClick={() => { if (!candidates.some((account) => account.id === accountId)) return; setMappings((current) => [...current, { accountId, siteId: site.id, role: 'ROLE_MANAGER' }]); setOpen(false) }}>관리자 추가</Button></div></ModalContent></Modal></div>
}
