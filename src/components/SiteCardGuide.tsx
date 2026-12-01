import { useState } from 'react'
import { SiteCard } from './SiteCard'

export function SiteCardGuide() {
  const [message, setMessage] = useState('')
  return <div className="button-guide site-card-guide">
    <h4>사이트 선택 카드</h4><p>사이트 이름과 역할을 확인하고 관리할 사이트를 선택합니다. 아래 동작은 스타일 가이드 예시입니다.</p>
    <div className="site-card-guide-grid"><SiteCard name="대전 독서모임" domain="reading.example.com" role="사이트 관리자" onSelect={() => setMessage('대전 독서모임 선택')} onEdit={() => setMessage('대전 독서모임 수정')} onDelete={() => setMessage('대전 독서모임 삭제')} /><SiteCard name="Seesaw 커뮤니티" role="시스템 관리자" onSelect={() => setMessage('Seesaw 커뮤니티 선택')} /></div>
    <p className="site-card-guide-result" role="status">{message ? `${message} 예시를 선택했습니다.` : '카드의 버튼을 눌러 동작을 확인하세요.'}</p>
    <h4>긴 이름과 선택 중 상태</h4><p>긴 내용은 카드 안에서 줄바꿈되며, 선택 중에는 중복 요청을 막습니다.</p>
    <div className="site-card-guide-grid"><SiteCard name="지역 문화와 독서 모임을 함께 만들어가는 커뮤니티 사이트" domain="community-for-everyone.example.com" role="사이트 관리자" onSelect={() => {}} selecting /></div>
    <p>수정·삭제 버튼은 해당 동작이 허용되는 경우에만 제공합니다. 실제 권한은 서버에서 확인해야 합니다.</p>
  </div>
}
