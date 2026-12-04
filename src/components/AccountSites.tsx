import { useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { SearchField } from './SearchField'
import { roleNames } from './roleTypes'
import type { Account, Site, RoleMapping } from './roleTypes'

type Props = { account: Account; sites: readonly Site[]; mappings: readonly RoleMapping[]; onAssignRole?: (site: Site) => void }

export function AccountSites({ account, sites, mappings, onAssignRole }: Props) {
  const [query, setQuery] = useState('')
  const visible = sites.filter((site) => `${site.name} ${site.domain}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  return <section className="role-management" aria-label={`${account.name} 계정의 연결 사이트`}><div className="role-management-heading"><div><span>ACCOUNT / SITES</span><h4>연결된 사이트</h4><p>{account.name} ({account.username}) 계정이 가입한 사이트와 역할입니다.</p></div><Badge>{sites.length}개 사이트</Badge></div>
    <div className="role-management-search"><SearchField label="연결 사이트 검색" placeholder="사이트 이름 또는 주소 검색" onSearch={setQuery} /></div>
    {visible.length ? <ul className="role-context-list">{visible.map((site) => <li key={site.id} className="role-context-row"><div className="role-context-info"><strong>{site.name}</strong><small>{site.domain}</small><div className="role-context-badges"><Badge>일반 회원</Badge>{mappings.filter((item) => item.accountId === account.id && item.siteId === site.id).map((item) => <Badge key={item.role} variant="primary">{roleNames[item.role]}</Badge>)}</div></div>{onAssignRole && <Button variant="secondary" size="small" onClick={() => onAssignRole(site)} aria-label={`${site.name} 역할 부여`}>역할 부여</Button>}</li>)}</ul> : <p className="role-context-empty">{query ? '검색 결과가 없습니다. 다른 검색어를 입력해 주세요.' : '연결된 사이트가 없습니다.'}</p>}
  </section>
}
