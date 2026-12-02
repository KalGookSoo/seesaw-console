import { Badge } from './Badge'
import { Button } from './Button'
import { Card, CardBody, CardFooter } from './Card'
import { Spinner } from './Display'

type SiteCardProps = Readonly<{
  name: string
  role: string
  domain?: string
  onSelect: () => void
  onEdit?: () => void
  onDelete?: () => void
  selecting?: boolean
}>

export function SiteCard({ name, role, domain, onSelect, onEdit, onDelete, selecting = false }: SiteCardProps) {
  return <Card className="site-card" aria-busy={selecting}>
    <CardBody className="site-card-body">
      <div className="site-card-top"><span className="site-card-symbol" aria-hidden="true">{Array.from(name.trim())[0] || 'S'}</span><Badge variant="primary">{role}</Badge></div>
      <div className="site-card-info"><h5>{name}</h5>{domain && <p>{domain}</p>}</div>
    </CardBody>
    <CardFooter className="site-card-actions">
      <Button size="small" onClick={onSelect} disabled={selecting} aria-label={`${name} ${selecting ? '선택 중' : '선택'}`}>{selecting ? <><Spinner label="사이트 선택 중" /> 선택 중</> : <>사이트 선택 <span aria-hidden="true">→</span></>}</Button>
      {(onEdit || onDelete) && <div className="site-card-management">{onEdit && <Button variant="secondary" size="small" onClick={onEdit} disabled={selecting} aria-label={`${name} 수정`}>수정</Button>}{onDelete && <Button variant="outline-danger" size="small" onClick={onDelete} disabled={selecting} aria-label={`${name} 삭제`}>삭제</Button>}</div>}
    </CardFooter>
  </Card>
}
