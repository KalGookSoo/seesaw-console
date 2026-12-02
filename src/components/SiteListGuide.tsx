import { useState } from 'react'
import { Button } from './Button'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { SiteList } from './SiteList'

const sites = [
  { id: 'reading', name: '대전 독서모임', domain: 'reading.example.com', role: '사이트 관리자', description: '책을 매개로 동네의 사람과 이야기를 연결하는 독서 커뮤니티입니다.', tags: '독서, 대전, 커뮤니티', searchEngineExposed: true, imageExposed: true, canEdit: true, canDelete: true },
  { id: 'archive', name: '마을 기록', domain: 'archive.example.com', role: '스태프', description: '지역의 일상과 기억을 모아 함께 기록하는 공간입니다.', tags: '기록, 지역', searchEngineExposed: false, imageExposed: false, canEdit: true, canDelete: true },
  { id: 'library', name: '작은 도서관', domain: 'library.example.com', role: '사이트 관리자', description: '함께 읽고 나누는 작은 도서관의 온라인 공간입니다.', tags: '도서관, 독서', canEdit: true, canDelete: true }
] as const

export function SiteListGuide() {
  const [message, setMessage] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const selected = sites.find((site) => site.id === deleteId)
  const describe = (id: string, action: string) => setMessage(`${sites.find((site) => site.id === id)?.name} ${action} 예시입니다.`)
  return <div className="site-list-guide">
    <h4>최고관리자 · 전체 사이트 관리</h4><p className="site-list-guide-intro">전체 사이트를 검색하고 생성·수정·삭제합니다.</p>
    <SiteList variant="admin" sites={sites} onSelect={(id) => describe(id, '선택')} onEdit={(id) => describe(id, '수정')} onDelete={setDeleteId} onCreate={() => setMessage('사이트 추가 예시입니다.')} />
    <h4>관리자 · 할당된 사이트</h4><p className="site-list-guide-intro">할당된 사이트를 선택하거나 편집 모드에서 수정합니다.</p>
    <SiteList variant="assigned" sites={[sites[0], sites[2]]} onSelect={(id) => describe(id, '선택')} onEdit={(id) => describe(id, '수정')} />
    <h4>스태프 · 할당된 사이트</h4><p className="site-list-guide-intro">할당된 사이트만 표시하며, 추가와 삭제는 제공하지 않습니다.</p>
    <SiteList variant="assigned" sites={[sites[1]]} onSelect={(id) => describe(id, '선택')} onEdit={(id) => describe(id, '수정')} />
    <p className="site-list-guide-result" role="status">{message}</p>
    <Modal open={!!selected} onOpenChange={(open) => { if (!open) setDeleteId(null) }}><ModalContent size="small"><ModalTitle>사이트 삭제 확인</ModalTitle><ModalDescription>{selected?.name} 삭제 예시입니다. 실제 사이트는 삭제되지 않습니다.</ModalDescription><div className="modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><ModalClose asChild><Button variant="danger" size="small" onClick={() => setMessage('사이트 삭제 확인 예시입니다.')}>삭제 확인</Button></ModalClose></div></ModalContent></Modal>
  </div>
}
