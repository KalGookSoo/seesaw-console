import { useEffect, useRef, useState } from 'react'
import { request } from '../auth/session'
import { Badge } from './Badge'
import { parseSiteTags } from '../utils/siteTags'
import { Button } from './Button'
import { Card, CardBody, CardFooter } from './Card'
import { CloseButton } from './CloseButton'
import { Spinner } from './Display'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './Popover'

type SiteCardProps = Readonly<{
  siteId?: string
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
  onDetails?: () => void
  onEdit?: () => void
  onDelete?: () => void
  selecting?: boolean
  variant?: 'default' | 'profile'
}>

export function SiteCard({ siteId, name, role, domain, description, tags, address, contactNumber, searchEngineExposed, imageExposed, onSelect, onDetails, onEdit, onDelete, selecting = false, variant = 'default' }: SiteCardProps) {
  const hasManageDetails = Boolean(onDetails)
  const cardRef = useRef<HTMLElement>(null)
  const [images, setImages] = useState<{ profileImage?: { id: string } | null; backgroundImage?: { id: string } | null }>({})
  const [profileFailed, setProfileFailed] = useState(false)
  useEffect(() => {
    const card = cardRef.current
    if (!siteId || !hasManageDetails || !card) return
    let active = true
    const load = async () => {
      try {
        const response = await request(`/sites/${encodeURIComponent(siteId)}/details`)
        if (response.ok && active) setImages(await response.json())
      } catch { /* 이미지 정보가 없어도 사이트 목록을 사용할 수 있다. */ }
    }
    if (typeof IntersectionObserver === 'undefined') { void load(); return () => { active = false } }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { observer.disconnect(); void load() }
    }, { rootMargin: '200px' })
    observer.observe(card)
    return () => { active = false; observer.disconnect() }
  }, [siteId, hasManageDetails])
  const imageUrl = (id: string) => `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'}/api/attachments/${encodeURIComponent(id)}`
  const tagList = parseSiteTags(tags)
  const hasDetails = Boolean(description || tagList.length || address?.value || address?.zipcode || contactNumber || searchEngineExposed !== undefined || imageExposed !== undefined)
  if (variant === 'profile') return <article className="site-profile" aria-busy={selecting}>
    <button className="site-profile-select" type="button" onClick={onSelect} disabled={selecting} aria-label={`${name} ${selecting ? '선택 중' : '선택'}`}>
      <span className="site-profile-symbol" aria-hidden="true">{Array.from(name.trim())[0] || 'S'}</span>
      <span className="site-profile-name">{name}</span><span className="site-profile-domain">{domain || '도메인 미설정'}</span><Badge variant="primary">{role}</Badge>
      {selecting && <Spinner label="사이트 선택 중" />}
    </button>
    {onEdit && <Button className="site-profile-edit" size="small" variant="secondary" iconOnly onClick={onEdit} disabled={selecting} aria-label={`${name} 수정`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg></Button>}
  </article>
  if (onDetails) return <article ref={cardRef} className="site-manage-card" aria-busy={selecting}>
    {images.backgroundImage && <img className="site-manage-card-background" src={imageUrl(images.backgroundImage.id)} alt="" loading="lazy" aria-hidden="true" />}
    <button type="button" className="site-manage-card-link" onClick={onSelect} disabled={selecting} aria-label={`${name} 워크스페이스로 이동`} />
    <div className="site-manage-card-main"><span className="site-manage-card-symbol" aria-hidden="true">{images.profileImage && !profileFailed ? <img src={imageUrl(images.profileImage.id)} alt="" loading="lazy" onError={() => setProfileFailed(true)} /> : Array.from(name.trim())[0] || 'S'}</span><div className="site-manage-card-copy"><div className="site-manage-card-title"><h5>{name}</h5><Badge variant="primary">{role}</Badge></div><p className="site-manage-card-domain">{domain || '도메인 미설정'}</p><p className="site-manage-card-description">{description || '등록된 사이트 설명이 없습니다.'}</p></div></div>
    <div className="site-manage-card-actions"><Popover><PopoverTrigger asChild><Button className="site-manage-card-menu-button" size="small" variant="secondary" iconOnly disabled={selecting} aria-label={`${name} 메뉴 열기`}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" /></svg></Button></PopoverTrigger><PopoverContent className="site-manage-menu" align="end" aria-label={`${name} 메뉴`}><PopoverClose asChild><button type="button" onClick={onDetails}>상세 정보 <span aria-hidden="true">↗</span></button></PopoverClose>{onEdit && <PopoverClose asChild><button type="button" onClick={onEdit}>정보 수정</button></PopoverClose>}{onDelete && <PopoverClose asChild><button type="button" onClick={onDelete}>삭제</button></PopoverClose>}</PopoverContent></Popover></div>
  </article>
  return <Card className="site-card" aria-busy={selecting}>
    <CardBody className="site-card-body">
      <div className="site-card-top"><div className="site-card-identity"><span className="site-card-symbol" aria-hidden="true">{Array.from(name.trim())[0] || 'S'}</span><div className="site-card-info"><h5>{name}</h5><p>{domain || '도메인 미설정'}</p></div></div><Badge variant="primary">{role}</Badge></div>
      <p className="site-card-description">{description || '등록된 사이트 설명이 없습니다.'}</p>
      <div className="site-card-meta"><div className="site-card-tags">{tagList.slice(0, 3).map((tag) => <Badge key={tag}>#{tag}</Badge>)}{tagList.length > 3 && <span className="site-card-extra">+{tagList.length - 3}</span>}</div>
        {!onDetails && hasDetails && <Popover><PopoverTrigger asChild><Button className="site-card-details-trigger" variant="link" size="small" aria-label={`${name} 상세 정보`}>상세 정보 <span aria-hidden="true">↗</span></Button></PopoverTrigger><PopoverContent className="site-card-popover" align="end" aria-label={`${name} 상세 정보`}><div className="site-card-popover-heading"><div><span>사이트 정보</span><strong>{name}</strong></div><PopoverClose asChild><CloseButton size="small" label="상세 정보 닫기" /></PopoverClose></div><dl className="site-card-detail-list">{description && <div><dt>설명</dt><dd>{description}</dd></div>}{tagList.length > 0 && <div><dt>태그</dt><dd>{tagList.join(', ')}</dd></div>}{(address?.value || address?.zipcode) && <div><dt>주소</dt><dd>{[address.value, address.zipcode].filter(Boolean).join(' · ')}</dd></div>}{contactNumber && <div><dt>연락처</dt><dd>{contactNumber}</dd></div>}{searchEngineExposed !== undefined && <div><dt>검색엔진 노출</dt><dd>{searchEngineExposed ? '허용' : '비허용'}</dd></div>}{imageExposed !== undefined && <div><dt>이미지 노출</dt><dd>{imageExposed ? '허용' : '비허용'}</dd></div>}</dl></PopoverContent></Popover>}
      </div>
    </CardBody>
    <CardFooter className="site-card-actions">
      {onDetails && <Button size="small" variant="secondary" onClick={onDetails} aria-label={`${name} 상세 정보`}>상세 정보</Button>}
      <Button size="small" onClick={onSelect} disabled={selecting} aria-label={`${name} ${selecting ? '선택 중' : '선택'}`}>{selecting ? <><Spinner label="사이트 선택 중" /> 선택 중</> : <>사이트 선택 <span aria-hidden="true">→</span></>}</Button>
      {(onEdit || onDelete) && <div className="site-card-management">{onEdit && <Button variant="secondary" size="small" onClick={onEdit} disabled={selecting} aria-label={`${name} 수정`}>수정</Button>}{onDelete && <Button variant="outline-danger" size="small" onClick={onDelete} disabled={selecting} aria-label={`${name} 삭제`}>삭제</Button>}</div>}
    </CardFooter>
  </Card>
}
