import { useState } from 'react'
import { Button } from './Button'
import { CloseButton } from './CloseButton'

export function CloseButtonGuide() {
  const [visible, setVisible] = useState(true)
  return <div className="button-guide close-guide">
    <h4>닫기 버튼</h4><p>모달, 알림 등 현재 표시된 영역을 닫을 때 사용합니다.</p>
    <div className="close-guide-examples"><div><span>작게</span><CloseButton size="small" label="작은 예시 닫기" /></div><div><span>기본</span><CloseButton label="기본 예시 닫기" /></div><div><span>크게</span><CloseButton size="large" label="큰 예시 닫기" /></div><div><span>비활성</span><CloseButton disabled label="비활성 예시 닫기" /></div></div>
    <h4>동작 예시</h4>{visible ? <div className="close-guide-demo"><span>닫기 버튼을 눌러 이 안내를 닫을 수 있습니다.</span><CloseButton label="안내 닫기" onClick={() => setVisible(false)} /></div> : <Button variant="secondary" onClick={() => setVisible(true)}>안내 다시 보기</Button>}
    <p>키보드 Tab 키로 포커스하고 Enter 또는 Space 키로 닫을 수 있습니다.</p>
  </div>
}
