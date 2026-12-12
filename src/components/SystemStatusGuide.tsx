import { useEffect, useState } from 'react'
import { SystemStatus } from './SystemStatus'
import type { ServiceStatus } from './SystemStatus'

const normal: readonly ServiceStatus[] = [
  { id: 'api', name: '콘텐츠 API', description: '사이트와 앱에 콘텐츠를 전달합니다.', state: 'normal' },
  { id: 'files', name: '파일 저장소', description: '이미지와 첨부파일을 보관합니다.', state: 'normal' },
  { id: 'search', name: '검색', description: '글과 사이트를 찾습니다.', state: 'normal' },
  { id: 'mail', name: '메일 발송', description: '문의 답변과 안내 메일을 보냅니다.', state: 'normal' },
]
const troubled = normal.map((service): ServiceStatus => service.id === 'search' ? { ...service, state: 'slow' } : service.id === 'mail' ? { ...service, state: 'down' } : service)

export function SystemStatusGuide() {
  const [checking, setChecking] = useState(false)
  const [checkedAt, setCheckedAt] = useState('2026년 12월 12일 오전 9:30')
  useEffect(() => {
    if (!checking) return
    const timer = window.setTimeout(() => {
      setChecking(false)
      setCheckedAt(new Date().toLocaleString('ko-KR', { dateStyle: 'long', timeStyle: 'short' }))
    }, 700)
    return () => window.clearTimeout(timer)
  }, [checking])
  return <div className="button-guide component-guide">
    <h4>모두 정상인 경우</h4><p>전체 상태를 한 문장으로 먼저 알리고 서비스별 상태를 이어서 보여 줍니다. 모든 상태는 가상의 예시입니다.</p>
    <SystemStatus services={normal} checkedAt={checkedAt} checking={checking} onRefresh={() => setChecking(true)} />
    <h4>일부 서비스에 문제가 있는 경우</h4><p>색상과 함께 ‘지연’, ‘중단’ 문구로 구분합니다.</p>
    <SystemStatus services={troubled} checkedAt="2026년 12월 12일 오전 9:30" onRefresh={() => {}} />
    <h4>확인하지 못한 경우</h4><p>이전 상태를 현재 상태처럼 남겨 두지 않고 확인 실패를 알립니다.</p>
    <SystemStatus services={normal} checkedAt="" error="연결 상태를 확인한 뒤 다시 확인해 주세요." onRefresh={() => {}} />
  </div>
}
