import { useState } from 'react'
import { Button } from './Button'
import { SiteFormModal } from './SiteFormModal'
import type { SiteEditValues } from './SiteEditForm'

const example: SiteEditValues = { name: '대전 독서모임', domain: 'reading.example.com', description: '책을 함께 읽고 이야기를 나누는 공간입니다.', distributionCode: 'COMMUNITY', tags: '독서, 대전', contactNumber: '042-000-0000', intro: '함께 읽는 즐거움', content: '책을 통해 이웃을 만나고 다양한 이야기를 나눕니다.', themeColor: '#4f6855', backgroundColor: '#ffffff', address: { value: '대전광역시 대덕구', zipcode: '34300' }, searchEngineExposed: true, imageExposed: true }
const empty: SiteEditValues = { name: '', domain: '', description: '', distributionCode: '', tags: '', contactNumber: '', intro: '', content: '', themeColor: '', backgroundColor: '', address: { value: '', zipcode: '' }, searchEngineExposed: false, imageExposed: false }

export function SiteFormGuide() {
  const [mode, setMode] = useState<'create' | 'edit' | null>(null)
  const [values, setValues] = useState(example)
  const [message, setMessage] = useState('')
  return <div className="button-guide site-form-guide"><h4>사이트 생성과 수정</h4><p>기본 정보와 소개, 디자인 및 노출 설정을 입력합니다. 프로필 이미지를 선택하면 미리 볼 수 있습니다.</p><div className="button-guide-row"><Button size="small" onClick={() => setMode('create')}>사이트 생성</Button><Button size="small" variant="secondary" onClick={() => setMode('edit')}>사이트 수정</Button></div><p role="status">{message || '입력한 내용은 예시 화면에만 반영됩니다.'}</p>{mode && <SiteFormModal open mode={mode} initialValues={mode === 'create' ? empty : values} onOpenChange={(open) => { if (!open) setMode(null) }} onSave={(next) => { setValues(next); setMessage(`${next.name} ${mode === 'create' ? '생성' : '수정'} 예시를 저장했습니다.`); setMode(null) }} />}</div>
}
