import { useState } from 'react'
import { Button } from './Button'
import { ButtonGroup } from './ButtonGroup'

export function ButtonGroupGuide() {
  const [view, setView] = useState('목록')

  return <div className="button-guide button-group-guide">
    <h4>기본 버튼 그룹</h4>
    <p>관련된 동작을 하나의 그룹으로 묶습니다.</p>
    <div className="button-guide-row"><ButtonGroup label="문서 작업"><Button variant="secondary">저장</Button><Button variant="secondary">미리보기</Button><Button variant="secondary">공유</Button></ButtonGroup></div>
    <h4>선택 상태</h4>
    <p>현재 선택한 보기를 누르면 상태가 바뀝니다.</p>
    <div className="button-guide-row"><ButtonGroup label="보기 방식">{['목록', '격자', '달력'].map((item) => <Button key={item} variant="secondary" aria-pressed={view === item} onClick={() => setView(item)}>{item}</Button>)}</ButtonGroup></div>
    <h4>크기와 비활성 상태</h4>
    <div className="button-guide-row"><ButtonGroup label="작은 버튼 그룹"><Button size="small" variant="secondary">이전</Button><Button size="small" variant="secondary">다음</Button></ButtonGroup><ButtonGroup label="큰 버튼 그룹"><Button size="large" variant="secondary">이전</Button><Button size="large" variant="secondary" disabled>다음</Button></ButtonGroup></div>
    <h4>세로 버튼 그룹</h4>
    <div className="button-guide-row"><ButtonGroup label="정렬 순서" orientation="vertical"><Button variant="secondary">최신순</Button><Button variant="secondary">오래된 순</Button><Button variant="secondary">이름순</Button></ButtonGroup></div>
    <p>각 버튼은 Tab 키로 이동하고 Enter 또는 Space 키로 실행합니다.</p>
  </div>
}
