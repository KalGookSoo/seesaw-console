import { useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { SearchField } from './SearchField'
import type { Account, Site } from './roleTypes'

type Props = { site: Site; administrators: readonly Account[]; onAdd?: () => void }

export function SiteAdministrators({ site, administrators, onAdd }: Props) {
  const [query, setQuery] = useState('')
  const visible = administrators.filter((account) => `${account.name} ${account.username}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  return <section className="role-management" aria-label={`${site.name} 관리자 현황`}><div className="role-management-heading"><div><span>SITE / ADMINISTRATORS</span><h4>사이트 관리자 현황</h4><p>{site.name} · {site.domain}</p></div>{onAdd && <Button size="small" onClick={onAdd}>+ 관리자 추가</Button>}</div>
    <div className="role-management-search"><SearchField label="관리자 검색" placeholder="이름 또는 아이디 검색" onSearch={setQuery} /></div><p className="role-management-count">관리자 {administrators.length}명</p>
    {visible.length ? <ul className="role-context-list">{visible.map((account) => <li key={account.id} className="role-context-row"><div className="role-context-info"><strong>{account.name}</strong><small>{account.username}</small></div><Badge variant="primary">사이트 관리자</Badge></li>)}</ul> : <p className="role-context-empty">{query ? '검색 결과가 없습니다. 다른 검색어를 입력해 주세요.' : '등록된 사이트 관리자가 없습니다.'}</p>}
  </section>
}
