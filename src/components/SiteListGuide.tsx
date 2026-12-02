import { useState } from 'react'
import { Button } from './Button'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { SiteList } from './SiteList'

const sites = [
  { id: 'reading', name: '대전 독서모임', domain: 'reading.example.com', role: '사이트 관리자', description: '책을 매개로 동네의 사람과 이야기를 연결하는 독서 커뮤니티입니다.', tags: '독서, 대전, 커뮤니티, 모임', address: { value: '대전광역시 대덕구', zipcode: '34300' }, contactNumber: '042-000-0000', searchEngineExposed: true, imageExposed: true, canEdit: true, canDelete: true },
  { id: 'archive', name: '마을 기록', domain: 'archive.example.com', role: '운영자', description: '지역의 일상과 기억을 모아 함께 기록하는 공간입니다.', tags: '기록, 지역', searchEngineExposed: false, imageExposed: false },
  { id: 'library', name: '작은 도서관', domain: 'library.example.com', role: '사이트 관리자', description: '함께 읽고 나누는 작은 도서관의 온라인 공간입니다.', tags: '도서관, 독서', canEdit: true }
] as const

export function SiteListGuide() {
  const [message, setMessage] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const selected = sites.find((site) => site.id === deleteId)
  return <div className="site-list-guide">
    <p className="site-list-guide-intro">사이트 카드와 동일한 정보를 사용합니다. 검색과 동작은 이 화면에서만 작동하는 예시입니다.</p>
    <SiteList sites={sites} onSelect={(id) => setMessage(`${sites.find((site) => site.id === id)?.name} 선택 예시입니다.`)} onEdit={(id) => setMessage(`${sites.find((site) => site.id === id)?.name} 수정 예시입니다.`)} onDelete={setDeleteId} onCreate={() => setMessage('사이트 추가 예시입니다.')} />
    <p className="site-list-guide-result" role="status">{message}</p>
    <Modal open={!!selected} onOpenChange={(open) => { if (!open) setDeleteId(null) }}><ModalContent size="small"><ModalTitle>사이트 삭제 확인</ModalTitle><ModalDescription>{selected?.name} 삭제 예시입니다. 실제 사이트는 삭제되지 않습니다.</ModalDescription><div className="modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><ModalClose asChild><Button variant="danger" size="small" onClick={() => setMessage('사이트 삭제 확인 예시입니다.')}>삭제 확인</Button></ModalClose></div></ModalContent></Modal>
    <h4>상태 안내</h4><p className="site-list-guide-intro">사이트가 없거나 불러오지 못한 경우를 확인합니다.</p>
    <div className="site-list-guide-states"><SiteList sites={[]} onSelect={() => {}} /><SiteList sites={[]} error="연결 상태를 확인한 후 다시 시도해 주세요." onSelect={() => {}} onRetry={() => setMessage('다시 시도 예시입니다.')} /></div>
  </div>
}
