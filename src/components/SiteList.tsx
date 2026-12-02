import { useState } from 'react'
import type { ComponentProps } from 'react'
import { Alert } from './Alert'
import { Button } from './Button'
import { Spinner } from './Display'
import { SearchField } from './SearchField'
import { SiteCard } from './SiteCard'

type SiteListItem = Omit<ComponentProps<typeof SiteCard>, 'onSelect' | 'onEdit' | 'onDelete' | 'selecting'> & Readonly<{ id: string; canEdit?: boolean; canDelete?: boolean }>
type SiteListProps = Readonly<{
  sites: readonly SiteListItem[]
  loading?: boolean
  error?: string
  selectingId?: string
  onSelect: (id: string) => void
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
  onRetry?: () => void
  onCreate?: () => void
}>

export function SiteList({ sites, loading = false, error, selectingId, onSelect, onEdit, onDelete, onRetry, onCreate }: SiteListProps) {
  const [query, setQuery] = useState('')
  const matching = sites.filter((site) => [site.name, site.domain, site.description, site.tags].some((value) => value?.toLocaleLowerCase().includes(query.toLocaleLowerCase())))
  return <section className="site-list" aria-label="사이트 목록">
    <div className="site-list-heading"><div><span className="site-list-eyebrow">WORKSPACES</span><h4>내 사이트</h4><p>관리할 사이트를 선택하세요.</p></div>{onCreate && <Button size="small" onClick={onCreate}>+ 사이트 추가</Button>}</div>
    <div className="site-list-toolbar"><SearchField label="사이트 검색" placeholder="이름, 도메인 또는 태그 검색" onSearch={setQuery} disabled={loading || !!error} /></div>
    {loading ? <div className="site-list-state"><Spinner label="사이트 불러오는 중" /><p>사이트를 불러오는 중입니다.</p></div> : error ? <Alert variant="danger" title="사이트를 불러오지 못했습니다" action={onRetry && <Button size="small" variant="secondary" onClick={onRetry}>다시 시도</Button>}>{error}</Alert> : <><p className="site-list-count" role="status">{query ? `검색 결과 ${matching.length}개` : `전체 ${sites.length}개 사이트`}</p>{matching.length ? <div className="site-list-grid">{matching.map(({ id, canEdit, canDelete, ...site }) => <SiteCard key={id} {...site} selecting={selectingId === id} onSelect={() => onSelect(id)} onEdit={canEdit && onEdit ? () => onEdit(id) : undefined} onDelete={canDelete && onDelete ? () => onDelete(id) : undefined} />)}</div> : <div className="site-list-state"><strong>{query ? '검색 결과가 없습니다.' : '등록된 사이트가 없습니다.'}</strong><p>{query ? '다른 검색어로 다시 찾아보세요.' : '접근 가능한 사이트가 생기면 여기에 표시됩니다.'}</p>{!query && onCreate && <Button size="small" variant="secondary" onClick={onCreate}>사이트 추가</Button>}</div>}</>}
  </section>
}
