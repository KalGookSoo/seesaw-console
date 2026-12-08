import { useState } from 'react'
import type { ComponentProps } from 'react'
import { Alert } from './Alert'
import { Button } from './Button'
import { Spinner } from './Display'
import { SearchField } from './SearchField'
import { SiteCard } from './SiteCard'

type SiteListItem = Omit<ComponentProps<typeof SiteCard>, 'onSelect' | 'onDetails' | 'onEdit' | 'onDelete' | 'selecting' | 'variant'> & Readonly<{ id: string; canEdit?: boolean; canDelete?: boolean }>
type SiteListProps = Readonly<{
  sites: readonly SiteListItem[]
  variant: 'admin' | 'assigned'
  loading?: boolean
  error?: string
  selectingId?: string
  onSelect: (id: string) => void
  onEdit?: (id: string) => void
  onDetails?: (id: string) => void
  onDelete?: (id: string) => void
  onRetry?: () => void
  onCreate?: () => void
}>

export function SiteList({ sites, variant, loading = false, error, selectingId, onSelect, onDetails, onEdit, onDelete, onRetry, onCreate }: SiteListProps) {
  const [query, setQuery] = useState('')
  const matching = sites.filter((site) => [site.name, site.domain, site.description, site.tags].some((value) => value?.toLocaleLowerCase().includes(query.toLocaleLowerCase())))
  return <section className={`site-list site-list--${variant}`} aria-label={variant === 'admin' ? '전체 사이트 관리' : '할당된 사이트 선택'}>
    <div className="site-list-heading"><div><span className="site-list-eyebrow">{variant === 'admin' ? 'SITE MANAGEMENT' : 'WORKSPACES'}</span><h4>{variant === 'admin' ? '사이트 관리' : '사이트를 선택해 주세요'}</h4><p>{variant === 'admin' ? '전체 사이트를 확인하고 관리합니다.' : '할당된 사이트를 선택해 시작하세요.'}</p></div>{onCreate && <Button size="small" onClick={onCreate}>+ 사이트 추가</Button>}</div>
    {variant === 'admin' && <div className="site-list-toolbar"><SearchField label="사이트 검색" placeholder="이름, 도메인 또는 태그 검색" onSearch={setQuery} disabled={loading || !!error} /></div>}
    {loading ? <div className="site-list-state"><Spinner label="사이트 불러오는 중" /><p>사이트를 불러오는 중입니다.</p></div> : error ? <Alert variant="danger" title="사이트를 불러오지 못했습니다" action={onRetry && <Button size="small" variant="secondary" onClick={onRetry}>다시 시도</Button>}>{error}</Alert> : <><p className="site-list-count" role="status">{query ? `검색 결과 ${matching.length}개` : `전체 ${sites.length}개 사이트`}</p>{matching.length ? <div className={variant === 'assigned' ? 'site-list-profiles' : 'site-list-grid'}>{matching.map(({ id, canEdit, canDelete, ...site }) => <SiteCard key={id} {...site} variant={variant === 'assigned' ? 'profile' : 'default'} selecting={selectingId === id} onSelect={() => onSelect(id)} onDetails={variant === 'admin' && onDetails ? () => onDetails(id) : undefined} onEdit={canEdit && onEdit ? () => onEdit(id) : undefined} onDelete={variant === 'admin' && canDelete && onDelete ? () => onDelete(id) : undefined} />)}</div> : <div className="site-list-state"><strong>{query ? '검색 결과가 없습니다.' : '등록된 사이트가 없습니다.'}</strong><p>{query ? '다른 검색어로 다시 찾아보세요.' : '접근 가능한 사이트가 생기면 여기에 표시됩니다.'}</p>{!query && onCreate && <Button size="small" variant="secondary" onClick={onCreate}>사이트 추가</Button>}</div>}</>}
  </section>
}
