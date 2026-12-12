import { Alert } from './Alert'
import { Badge } from './Badge'
import { Button } from './Button'

export type ServiceStatus = Readonly<{ id: string; name: string; description: string; state: 'normal' | 'slow' | 'down' }>
type SystemStatusProps = Readonly<{
  services: readonly ServiceStatus[]
  checkedAt: string
  checking?: boolean
  error?: string
  onRefresh: () => void
}>

const states = { normal: { label: '정상', variant: 'success' }, slow: { label: '지연', variant: 'warning' }, down: { label: '중단', variant: 'danger' } } as const

function summaryOf(services: readonly ServiceStatus[]) {
  const down = services.filter((service) => service.state === 'down').length
  const slow = services.filter((service) => service.state === 'slow').length
  if (down) return `${down}개 서비스가 중단되었습니다.`
  if (slow) return `${slow}개 서비스의 응답이 느립니다.`
  return '모든 서비스가 정상입니다.'
}

/** 서비스별 상태를 한 줄씩 보여 준다. 상태 확인 요청은 사용하는 화면에서 처리한다. */
export function SystemStatus({ services, checkedAt, checking = false, error, onRefresh }: SystemStatusProps) {
  return <section className="system-status" aria-label="시스템 상태" aria-busy={checking}>
    <div className="system-status-heading">
      <div><h4>시스템 상태</h4><p role="status">{checking ? '상태를 확인하고 있습니다.' : error ? '상태를 확인하지 못했습니다.' : summaryOf(services)}</p></div>
      <Button size="small" variant="secondary" disabled={checking} onClick={onRefresh}>{checking ? '확인 중…' : '다시 확인'}</Button>
    </div>
    {error ? <Alert variant="danger" title="상태를 확인하지 못했습니다">{error}</Alert> : <>
      <ul className="system-status-list">{services.map((service) => <li key={service.id}><div><strong>{service.name}</strong><p>{service.description}</p></div><Badge variant={states[service.state].variant} dot>{states[service.state].label}</Badge></li>)}</ul>
      <p className="system-status-time">마지막 확인 {checkedAt}</p>
    </>}
  </section>
}
