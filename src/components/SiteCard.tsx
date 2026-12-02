import { Badge } from './Badge'
import { Button } from './Button'
import { Card, CardBody, CardFooter } from './Card'
import { CloseButton } from './CloseButton'
import { Spinner } from './Display'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './Popover'

type SiteCardProps = Readonly<{
  name: string
  role: string
  domain?: string
  description?: string | null
  tags?: string | null
  address?: Readonly<{ value?: string | null; zipcode?: string | null }> | null
  contactNumber?: string | null
  searchEngineExposed?: boolean
  imageExposed?: boolean
  onSelect: () => void
  onEdit?: () => void
  onDelete?: () => void
  selecting?: boolean
  variant?: 'default' | 'profile'
  editing?: boolean
}>

export function SiteCard({ name, role, domain, description, tags, address, contactNumber, searchEngineExposed, imageExposed, onSelect, onEdit, onDelete, selecting = false, variant = 'default', editing = false }: SiteCardProps) {
  const tagList = (tags ?? '').split(',').map((tag) => tag.trim()).filter(Boolean)
  const hasDetails = Boolean(description || tagList.length || address?.value || address?.zipcode || contactNumber || searchEngineExposed !== undefined || imageExposed !== undefined)
  if (variant === 'profile') return <article className="site-profile" aria-busy={selecting}>
    <button className="site-profile-select" type="button" onClick={editing ? onEdit : onSelect} disabled={selecting || (editing && !onEdit)} aria-label={`${name} ${editing ? '수정' : selecting ? '선택 중' : '선택'}`}>
      <span className="site-profile-symbol" aria-hidden="true">{Array.from(name.trim())[0] || 'S'}{editing && onEdit && <span className="site-profile-pencil">✎</span>}</span>
      <span className="site-profile-name">{name}</span><span className="site-profile-domain">{domain || '도메인 미설정'}</span><Badge variant="primary">{role}</Badge>
      {editing && !onEdit && <span className="site-profile-unavailable">수정할 수 없습니다</span>}{selecting && <Spinner label="사이트 선택 중" />}
    </button>
  </article>
  return <Card className="site-card" aria-busy={selecting}>
    <CardBody className="site-card-body">
      <div className="site-card-top"><div className="site-card-identity"><span className="site-card-symbol" aria-hidden="true">{Array.from(name.trim())[0] || 'S'}</span><div className="site-card-info"><h5>{name}</h5><p>{domain || '도메인 미설정'}</p></div></div><Badge variant="primary">{role}</Badge></div>
      <p className="site-card-description">{description || '등록된 사이트 설명이 없습니다.'}</p>
      <div className="site-card-meta"><div className="site-card-tags">{tagList.slice(0, 3).map((tag) => <Badge key={tag}>{tag}</Badge>)}{tagList.length > 3 && <span className="site-card-extra">+{tagList.length - 3}</span>}</div>
        {hasDetails && <Popover><PopoverTrigger asChild><Button className="site-card-details-trigger" variant="link" size="small" aria-label={`${name} 상세 정보`}>상세 정보 <span aria-hidden="true">↗</span></Button></PopoverTrigger><PopoverContent className="site-card-popover" align="end" aria-label={`${name} 상세 정보`}><div className="site-card-popover-heading"><div><span>사이트 정보</span><strong>{name}</strong></div><PopoverClose asChild><CloseButton size="small" label="상세 정보 닫기" /></PopoverClose></div><dl className="site-card-detail-list">{description && <div><dt>설명</dt><dd>{description}</dd></div>}{tagList.length > 0 && <div><dt>태그</dt><dd>{tagList.join(', ')}</dd></div>}{(address?.value || address?.zipcode) && <div><dt>주소</dt><dd>{[address.value, address.zipcode].filter(Boolean).join(' · ')}</dd></div>}{contactNumber && <div><dt>연락처</dt><dd>{contactNumber}</dd></div>}{searchEngineExposed !== undefined && <div><dt>검색엔진 노출</dt><dd>{searchEngineExposed ? '허용' : '비허용'}</dd></div>}{imageExposed !== undefined && <div><dt>이미지 노출</dt><dd>{imageExposed ? '허용' : '비허용'}</dd></div>}</dl></PopoverContent></Popover>}
      </div>
    </CardBody>
    <CardFooter className="site-card-actions">
      <Button size="small" onClick={onSelect} disabled={selecting} aria-label={`${name} ${selecting ? '선택 중' : '선택'}`}>{selecting ? <><Spinner label="사이트 선택 중" /> 선택 중</> : <>사이트 선택 <span aria-hidden="true">→</span></>}</Button>
      {(onEdit || onDelete) && <div className="site-card-management">{onEdit && <Button variant="secondary" size="small" onClick={onEdit} disabled={selecting} aria-label={`${name} 수정`}>수정</Button>}{onDelete && <Button variant="outline-danger" size="small" onClick={onDelete} disabled={selecting} aria-label={`${name} 삭제`}>삭제</Button>}</div>}
    </CardFooter>
  </Card>
}
