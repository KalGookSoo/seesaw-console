import { useState } from 'react'
import { Link } from 'react-router'
import { Badge } from './Badge'
import { ListGroup, ListGroupItem } from './ListGroup'

const choices = ['새로운 소식', '작업 알림', '주간 요약']

export function ListGroupGuide() {
  const [selected, setSelected] = useState<string[]>(['작업 알림'])
  return <div className="button-guide list-group-guide">
    <h4>기본 목록</h4><p>관련된 정보를 구분선과 함께 간결하게 표시합니다.</p>
    <ListGroup aria-label="기본 목록"><ListGroupItem><div className="list-group-row"><span>작업 항목</span><Badge>12</Badge></div></ListGroupItem><ListGroupItem><div className="list-group-row"><span>완료한 항목</span><Badge variant="success">8</Badge></div></ListGroupItem><ListGroupItem><div className="list-group-row"><span>확인이 필요한 항목</span><Badge variant="warning">4</Badge></div></ListGroupItem></ListGroup>
    <h4>탐색 목록</h4><p>이동할 수 있는 항목은 실제 링크로 제공합니다.</p>
    <ListGroup variant="separated" aria-label="탐색 목록"><ListGroupItem><Link className="list-group-action" to="/style-guide/foundation"><span className="list-group-icon" aria-hidden="true">◈</span><span className="list-group-copy"><strong>디자인 토큰</strong><small>색상, 타이포그래피와 간격</small></span><span className="list-group-arrow" aria-hidden="true">↗</span></Link></ListGroupItem><ListGroupItem><Link className="list-group-action" to="/style-guide/atoms"><span className="list-group-icon" aria-hidden="true">✳</span><span className="list-group-copy"><strong>기본 요소</strong><small>버튼, 입력 요소와 상태</small></span><span className="list-group-arrow" aria-hidden="true">↗</span></Link></ListGroupItem></ListGroup>
    <h4>선택 가능한 목록</h4><p>여러 항목을 독립적으로 선택할 수 있습니다.</p>
    <ListGroup aria-label="알림 수신 항목">{choices.map((choice) => <ListGroupItem key={choice}><label className="list-group-choice"><input type="checkbox" checked={selected.includes(choice)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, choice] : current.filter((item) => item !== choice))} /><span className="list-group-copy"><strong>{choice}</strong><small>{choice === '주간 요약' ? '한 주의 주요 내용을 모아서 받습니다.' : '관련 내용을 확인할 수 있습니다.'}</small></span></label></ListGroupItem>)}</ListGroup><p role="status">선택한 항목: {selected.length}개</p>
    <h4>상세 정보와 상태</h4><p>보조 설명과 상태를 함께 보여주며 긴 내용은 자연스럽게 줄바꿈됩니다.</p>
    <ListGroup variant="flush" aria-label="활동 상태"><ListGroupItem><div className="list-group-row list-group-detail"><span className="list-group-avatar" aria-hidden="true">S</span><span className="list-group-copy"><strong>작업이 완료되었습니다</strong><small>요청한 변경 사항이 정상적으로 반영되었습니다.</small></span><Badge variant="success" dot>완료</Badge></div></ListGroupItem><ListGroupItem><div className="list-group-row list-group-detail"><span className="list-group-avatar list-group-avatar--warm" aria-hidden="true">!</span><span className="list-group-copy"><strong>확인이 필요한 길고 상세한 안내 내용도 작은 화면에서 자연스럽게 줄바꿈됩니다</strong><small>추가 정보를 살펴본 후 다음 작업을 진행하세요.</small></span><Badge variant="warning" dot>확인</Badge></div></ListGroupItem></ListGroup>
  </div>
}
