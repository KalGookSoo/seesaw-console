import { useState } from 'react'
import { Button } from './Button'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { SiteCard } from './SiteCard'

export function SiteCardGuide() {
  const [message, setMessage] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  return <div className="button-guide site-card-guide">
    <h4>사이트 선택</h4><p>사이트의 이름과 주소, 내 역할을 확인한 뒤 선택합니다.</p>
    <div className="site-card-guide-grid"><SiteCard name="대전 독서모임" domain="reading.example.com" role="사이트 관리자" onSelect={() => setMessage('대전 독서모임을 선택했습니다.')} onEdit={() => setMessage('대전 독서모임 수정 예시입니다.')} onDelete={() => setDeleteOpen(true)} /><SiteCard name="Seesaw 커뮤니티" domain="community.example.com" role="운영자" onSelect={() => setMessage('Seesaw 커뮤니티를 선택했습니다.')} /></div>
    <p className="site-card-guide-result" role="status">{message || '카드의 동작을 선택해 보세요.'}</p>
    <Modal open={deleteOpen} onOpenChange={setDeleteOpen}><ModalContent size="small"><ModalTitle>사이트 삭제 확인</ModalTitle><ModalDescription>대전 독서모임 삭제 예시입니다. 실제 사이트는 삭제되지 않습니다.</ModalDescription><div className="modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><ModalClose asChild><Button variant="danger" size="small" onClick={() => setMessage('사이트 삭제 확인 예시입니다.')}>삭제 확인</Button></ModalClose></div></ModalContent></Modal>
    <h4>긴 정보와 주소가 없는 사이트</h4><p>이름과 주소가 길어도 카드 밖으로 넘치지 않으며, 주소가 없으면 이름과 역할만 표시합니다.</p>
    <div className="site-card-guide-grid"><SiteCard name="지역 문화와 독서 모임을 함께 만들어가는 커뮤니티 사이트" domain="community-for-everyone-with-a-long-domain.example.com" role="사이트 관리자" onSelect={() => setMessage('긴 이름의 사이트를 선택했습니다.')} /><SiteCard name="마을 기록" role="운영자" onSelect={() => setMessage('마을 기록을 선택했습니다.')} /></div>
    <h4>선택 중</h4><p>처리 중에는 중복 요청을 막고 진행 상태를 표시합니다.</p>
    <div className="site-card-guide-grid"><SiteCard name="작은 도서관" domain="library.example.com" role="사이트 관리자" onSelect={() => {}} onEdit={() => {}} onDelete={() => {}} selecting /></div>
  </div>
}
