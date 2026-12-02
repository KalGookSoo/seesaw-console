import { useState } from 'react'
import { Button } from './Button'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { SiteCard } from './SiteCard'

export function SiteCardGuide() {
  const [message, setMessage] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  return <div className="button-guide site-card-guide">
    <h4>사이트 선택 카드</h4><p>사이트의 설명과 태그를 살펴보고, 상세 정보 버튼에서 주소와 공개 설정을 확인합니다.</p>
    <div className="site-card-guide-grid"><SiteCard name="대전 독서모임" domain="reading.example.com" role="사이트 관리자" description="책을 매개로 동네의 사람과 이야기를 연결하는 독서 커뮤니티입니다." tags="독서, 대전, 커뮤니티, 모임" address={{ value: '대전광역시 대덕구', zipcode: '34300' }} contactNumber="042-000-0000" searchEngineExposed imageExposed onSelect={() => setMessage('대전 독서모임을 선택했습니다.')} onEdit={() => setMessage('대전 독서모임 수정 예시입니다.')} onDelete={() => setDeleteOpen(true)} /><SiteCard name="마을 기록" domain="archive.example.com" role="운영자" description="지역의 일상과 기억을 모아 함께 기록하는 공간입니다." tags="기록, 지역" searchEngineExposed={false} imageExposed={false} onSelect={() => setMessage('마을 기록을 선택했습니다.')} /></div>
    <p className="site-card-guide-result" role="status">{message || '사이트를 선택하거나 상세 정보를 열어 보세요.'}</p>
    <Modal open={deleteOpen} onOpenChange={setDeleteOpen}><ModalContent size="small"><ModalTitle>사이트 삭제 확인</ModalTitle><ModalDescription>대전 독서모임 삭제 예시입니다. 실제 사이트는 삭제되지 않습니다.</ModalDescription><div className="modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><ModalClose asChild><Button variant="danger" size="small" onClick={() => setMessage('사이트 삭제 확인 예시입니다.')}>삭제 확인</Button></ModalClose></div></ModalContent></Modal>
  </div>
}
