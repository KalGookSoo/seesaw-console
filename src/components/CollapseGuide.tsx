import { useState } from 'react'
import { Badge } from './Badge'
import { Button } from './Button'
import { Card, CardBody } from './Card'
import { Collapse, CollapseContent, CollapseTrigger } from './Collapse'
import { FormField } from './FormField'

function Chevron() {
  return <svg className="collapse-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
}

export function CollapseGuide() {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [name, setName] = useState('')
  return <div className="button-guide collapse-guide">
    <h4>간결한 상세 보기</h4><p>본문을 유지하면서 보조 정보만 열고 닫습니다.</p>
    <div className="collapse-example collapse-brief"><div className="collapse-brief-heading"><span className="collapse-symbol" aria-hidden="true">✳</span><div><strong>안내 사항</strong><p>필요한 내용을 먼저 확인하세요.</p></div></div><Collapse open={detailsOpen} onOpenChange={setDetailsOpen}><CollapseTrigger asChild><button className="collapse-text-trigger" type="button">{detailsOpen ? '상세 내용 접기' : '상세 내용 보기'} <Chevron /></button></CollapseTrigger><CollapseContent><p>접힌 영역은 추가 설명을 제공합니다. 필수 정보는 항상 보이는 영역에 둡니다.</p></CollapseContent></Collapse></div>
    <h4>카드 안의 보조 정보</h4><p>카드 전체를 접지 않고 관련 정보만 펼칩니다.</p>
    <Card variant="outlined" className="collapse-example"><CardBody><div className="collapse-card-heading"><div><h5>작업 요약</h5><p>최근 작업의 상태를 확인합니다.</p></div><Badge variant="success" dot>정상</Badge></div><Collapse><CollapseTrigger asChild><button type="button" className="collapse-card-trigger"><span>작업 세부 정보</span><Chevron /></button></CollapseTrigger><CollapseContent><dl className="collapse-details"><div><dt>상태</dt><dd>완료</dd></div><div><dt>처리 항목</dt><dd>12건</dd></div><div><dt>최근 확인</dt><dd>오늘</dd></div></dl></CollapseContent></Collapse></CardBody></Card>
    <h4>추가 입력 옵션</h4><p>선택적인 입력 항목을 필요할 때만 표시합니다. 입력값은 접었다 다시 열어도 유지됩니다.</p>
    <div className="collapse-example collapse-options"><Collapse open={optionsOpen} onOpenChange={setOptionsOpen}><CollapseTrigger asChild><Button variant="secondary">{optionsOpen ? '옵션 접기' : '추가 옵션'} <Chevron /></Button></CollapseTrigger><CollapseContent><div className="collapse-options-body"><FormField label="표시 이름" placeholder="표시 이름을 입력하세요" value={name} onChange={(event) => setName(event.target.value)} /><p>이 값은 예시 화면에서만 유지됩니다.</p></div></CollapseContent></Collapse></div>
    <h4>기본으로 열린 영역과 비활성 상태</h4><p>상황에 따라 초기 상태와 사용 가능 여부를 지정할 수 있습니다.</p>
    <div className="collapse-example collapse-inline"><Collapse defaultOpen><CollapseTrigger asChild><button type="button" className="collapse-card-trigger"><span>현재 열려 있는 안내</span><Chevron /></button></CollapseTrigger><CollapseContent><p>처음부터 펼쳐진 내용을 다시 접을 수 있습니다.</p></CollapseContent></Collapse><Collapse disabled><CollapseTrigger asChild><button type="button" className="collapse-card-trigger"><span>사용할 수 없는 안내</span><Chevron /></button></CollapseTrigger><CollapseContent><p>비활성 상태의 내용입니다.</p></CollapseContent></Collapse></div>
  </div>
}
