import { useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { Pagination } from './Pagination'
import { SearchField } from './SearchField'

type Account = Readonly<{ id: string; name: string; username: string }>
type Site = Readonly<{ id: string; name: string; domain: string }>
type Mapping = Readonly<{ accountId: string; siteId: string }>
type Props = Readonly<{ accounts: readonly Account[]; sites: readonly Site[]; memberships: readonly Mapping[]; initialMappings?: readonly Mapping[] }>
const PAGE_SIZE = 4

function Picker<T extends { id: string; name: string }>({ label, items, detail, selected, onSelect }: Readonly<{ label: string; items: readonly T[]; detail: (item: T) => string; selected: string; onSelect: (id: string) => void }>) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const filtered = items.filter((item) => `${item.name} ${detail(item)}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  const pages = Math.ceil(filtered.length / PAGE_SIZE)
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  return <section className="role-picker" aria-label={`${label} 선택`}><SearchField label={`${label} 검색`} placeholder={`${label} 검색`} onSearch={(value) => { setQuery(value); setPage(1) }} /><p className="role-picker-count" role="status">검색 결과 {filtered.length}개</p>{visible.length ? <div className="role-picker-list">{visible.map((item) => <button type="button" key={item.id} className="role-picker-item" aria-pressed={selected === item.id} onClick={() => onSelect(item.id)}><span><strong>{item.name}</strong><small>{detail(item)}</small></span>{selected === item.id && <span aria-hidden="true">✓</span>}</button>)}</div> : <p className="role-picker-empty">{items.length === 0 && label === '계정' ? '이 사이트에 가입된 회원이 없습니다.' : '검색 결과가 없습니다.'}</p>}{pages > 1 && <Pagination label={`${label} 페이지 탐색`} page={page} totalPages={pages} onPageChange={setPage} />}</section>
}

export function AccountRoleManagement({ accounts, sites, memberships, initialMappings = [] }: Props) {
  const [mappings, setMappings] = useState<readonly Mapping[]>(initialMappings)
  const [open, setOpen] = useState(false)
  const [accountId, setAccountId] = useState('')
  const [siteId, setSiteId] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState('')
  const account = accounts.find((item) => item.id === accountId)
  const site = sites.find((item) => item.id === siteId)
  const siteMembers = accounts.filter((item) => memberships.some((membership) => membership.accountId === item.id && membership.siteId === siteId))
  const duplicate = mappings.some((item) => item.accountId === accountId && item.siteId === siteId)
  const visible = mappings.map((mapping) => ({ ...mapping, account: accounts.find((item) => item.id === mapping.accountId), site: sites.find((item) => item.id === mapping.siteId) })).filter((item) => item.account && item.site && `${item.account.name} ${item.account.username} ${item.site.name} ${item.site.domain}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  const pages = Math.ceil(visible.length / PAGE_SIZE)
  const currentPage = Math.min(page, Math.max(pages, 1))
  return <section className="role-management" aria-label="계정과 사이트 역할 관리"><div className="role-management-heading"><div><span>ACCESS MANAGEMENT</span><h4>사이트 관리자 권한</h4><p>계정과 사이트를 연결하고 관리자 권한을 부여합니다.</p></div><Button size="small" onClick={() => { setAccountId(''); setSiteId(''); setOpen(true) }}>+ 권한 부여</Button></div><div className="role-management-search"><SearchField label="권한 목록 검색" placeholder="계정 또는 사이트 검색" onSearch={(value) => { setQuery(value); setPage(1) }} /></div><p className="role-management-count" role="status">{message || `연결 ${visible.length}건`}</p>{visible.length ? <div className="role-management-list">{visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((item) => <div className="role-management-row" key={`${item.accountId}-${item.siteId}`}><div><strong>{item.account!.name}</strong><small>{item.account!.username}</small></div><span className="role-management-arrow" aria-hidden="true">→</span><div><strong>{item.site!.name}</strong><small>{item.site!.domain}</small></div><Badge variant="primary">사이트 관리자</Badge></div>)}</div> : <div className="role-management-empty">{query ? '검색 결과가 없습니다.' : '연결된 사이트 관리자가 없습니다.'}</div>}{pages > 1 && <Pagination label="권한 목록 페이지 탐색" page={currentPage} totalPages={pages} onPageChange={setPage} />}
    <Modal open={open} onOpenChange={setOpen}><ModalContent className="role-management-modal" size="large"><ModalTitle>사이트 관리자 권한 부여</ModalTitle><ModalDescription>사이트를 선택한 뒤 가입된 회원을 검색하세요. 예시 데이터에만 반영됩니다.</ModalDescription><div className="role-modal-body"><div className="role-picker-grid"><Picker label="사이트" items={sites} detail={(item) => item.domain} selected={siteId} onSelect={(id) => { setSiteId(id); setAccountId('') }} />{siteId ? <Picker key={siteId} label="계정" items={siteMembers} detail={(item) => item.username} selected={accountId} onSelect={setAccountId} /> : <section className="role-picker" aria-label="계정 선택"><p className="role-picker-empty">사이트를 먼저 선택해 주세요.</p></section>}</div><div className="role-selection-summary"><span>선택한 계정 <strong>{account?.name || '선택 전'}</strong></span><span aria-hidden="true">→</span><span>사이트 <strong>{site?.name || '선택 전'}</strong></span><Badge variant="primary">사이트 관리자</Badge></div>{duplicate && <p className="role-duplicate" role="alert">이미 해당 사이트에 관리자 권한이 있습니다.</p>}</div><div className="role-modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><Button size="small" disabled={!account || !site || duplicate} onClick={() => { if (!account || !site || duplicate) return; setMappings((current) => [{ accountId, siteId }, ...current]); setPage(1); setMessage(`${account.name} 계정에 ${site.name} 관리자 권한을 부여했습니다.`); setOpen(false) }}>권한 부여</Button></div></ModalContent></Modal>
  </section>
}
