import { Accordion } from './Accordion'
import { Button } from './Button'
import { FormField } from './FormField'

export function AccordionGuide() {
  return <div className="button-guide accordion-guide">
    <h4>기본 아코디언</h4><p>한 번에 하나의 항목을 열고, 열린 항목을 다시 눌러 닫을 수 있습니다.</p>
    <Accordion type="single" headingLevel={5} defaultValue="overview" items={[
      { value: 'overview', title: '아코디언이란?', content: <p>관련 내용을 제목 아래에 접어 두고 필요한 내용을 펼쳐 볼 수 있습니다.</p> },
      { value: 'usage', title: '언제 사용하나요?', content: <p>자주 묻는 질문이나 선택적으로 확인할 상세 정보를 정리할 때 사용합니다.</p> },
      { value: 'keyboard', title: '키보드로 사용할 수 있나요?', content: <p>Tab으로 이동하고 Enter 또는 Space로 펼칩니다. 방향키로 항목 간 이동도 가능합니다.</p> },
    ]} />
    <h4>여러 항목 열기</h4><p>항목을 서로 독립적으로 열고 닫을 수 있습니다.</p>
    <Accordion type="multiple" headingLevel={5} defaultValue={['general', 'notifications']} items={[
      { value: 'general', title: '일반 설정', description: '기본 설정과 표시 방식', content: <p>작업 환경에 맞는 기본 설정을 확인합니다.</p> },
      { value: 'notifications', title: '알림 설정', description: '알림 수신 방법', content: <p>알림을 확인하고 수신 방법을 관리합니다.</p> },
      { value: 'security', title: '보안 설정', content: <p>계정과 관련된 보안 설정을 확인합니다.</p> },
    ]} />
    <h4>분리된 항목과 비활성 상태</h4><p>각 항목을 독립된 카드처럼 표시할 수 있습니다.</p>
    <Accordion type="single" headingLevel={5} variant="separated" items={[
      { value: 'available', title: '이용 가능한 항목', content: <p>설명을 열어 확인할 수 있습니다.</p> },
      { value: 'disabled', title: '사용할 수 없는 항목', description: '현재 선택할 수 없습니다.', content: <p>표시되지 않는 내용입니다.</p>, disabled: true },
      { value: 'long', title: '제목이 길어져도 작은 화면에서 내용을 확인할 수 있는 아코디언 항목', content: <p>긴 제목과 본문은 영역 안에서 자연스럽게 줄바꿈됩니다. 레이아웃을 벗어나지 않고 내용을 읽을 수 있습니다.</p> },
    ]} />
    <h4>내용과 입력 요소</h4><p>펼친 영역에 링크와 입력 요소를 함께 배치할 수 있습니다.</p>
    <Accordion type="single" headingLevel={5} items={[{ value: 'form', title: '상세 옵션', description: '선택적으로 입력할 수 있습니다.', content: <div className="accordion-guide-form"><FormField label="표시 이름" placeholder="표시 이름을 입력하세요" /><Button variant="secondary" size="small">확인</Button></div> }]} />
  </div>
}
