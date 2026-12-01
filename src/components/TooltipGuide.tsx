import { Button } from './Button'
import { Input } from './Input'
import { Tooltip } from './Tooltip'

export function TooltipGuide() {
  return <div className="button-guide tooltip-guide">
    <h4>아이콘 버튼 설명</h4><p>마우스를 올리거나 키보드로 포커스하면 설명이 나타납니다.</p>
    <div className="tooltip-guide-row"><Tooltip content="현재 페이지를 새로고침합니다"><Button variant="secondary" iconOnly aria-label="새로고침"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14-5L4 8m0-4v4h4M4 13a8 8 0 0 0 14 5l2-2m0 4v-4h-4" /></svg></Button></Tooltip><Tooltip content="사이트 주소를 복사합니다"><Button variant="secondary" iconOnly aria-label="주소 복사"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg></Button></Tooltip></div>
    <h4>방향</h4><p>기본 방향을 지정할 수 있으며 화면 공간이 부족하면 위치가 조정됩니다.</p>
    <div className="tooltip-guide-row">{(['top', 'right', 'bottom', 'left'] as const).map((side) => <Tooltip key={side} side={side} content={`${{ top: '위', right: '오른쪽', bottom: '아래', left: '왼쪽' }[side]} 방향 설명`}><Button variant="secondary">{{ top: '위', right: '오른쪽', bottom: '아래', left: '왼쪽' }[side]}</Button></Tooltip>)}</div>
    <h4>입력 요소 설명</h4><p>툴팁은 보조 설명에 사용합니다. 필수 지침이나 오류는 항상 확인할 수 있는 별도의 텍스트로 제공합니다.</p>
    <div className="tooltip-guide-input"><label className="form-field-label" htmlFor="tooltip-site-name">사이트 이름</label><Tooltip content="관리 화면에서 사이트를 구분하는 이름입니다"><Input id="tooltip-site-name" placeholder="사이트 이름을 입력하세요" /></Tooltip></div>
    <p>Escape 키로 닫을 수 있으며, 터치 화면에서 꼭 필요한 정보는 툴팁에만 넣지 않습니다.</p>
  </div>
}
