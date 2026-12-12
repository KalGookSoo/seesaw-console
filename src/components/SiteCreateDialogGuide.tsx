import { useState } from 'react'
import { Button } from './Button'
import { sampleDistributionCodes } from './guideSamples'
import { SiteCreateDialog } from './SiteCreateDialog'

export function SiteCreateDialogGuide() {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  return <div className="button-guide">
    <h4>다섯 단계로 사이트 만들기</h4><p>기본 정보, 소개와 연락처, 디자인, 공개 설정을 차례로 입력하고 마지막에 한 번에 확인합니다.</p>
    <div className="button-guide-row"><Button size="small" onClick={() => { setMessage(''); setOpen(true) }}>사이트 생성 열기</Button></div>
    <p role="status">{message || '입력한 내용은 전송되지 않으며 실제 사이트도 만들어지지 않습니다.'}</p>
    {open && <SiteCreateDialog loadCodes={sampleDistributionCodes} createSite={async () => new Response(JSON.stringify({ id: 'example' }), { status: 201 })} onClose={() => setOpen(false)} onCreated={() => { setOpen(false); setMessage('사이트 생성 예시를 마쳤습니다. 실제 사이트는 만들어지지 않았습니다.') }} />}
  </div>
}
