import { Scrollspy } from './Scrollspy'
import type { ScrollspySection } from './Scrollspy'

const overview: readonly ScrollspySection[] = [
  { id: 'intro', title: '소개', content: <><p>스크롤스파이는 현재 읽고 있는 영역을 목차에 표시합니다.</p><p>아래로 스크롤하거나 목차를 선택해 각 내용을 살펴보세요.</p></> },
  { id: 'features', title: '주요 기능', content: <><p>현재 위치를 강조하고 원하는 구역으로 빠르게 이동할 수 있습니다.</p><p>목차는 콘텐츠의 순서에 맞춰 구성합니다.</p></> },
  { id: 'usage', title: '사용 방법', content: <><p>긴 문서에서 필요한 내용을 찾을 때 사용합니다.</p><p>키보드로 목차를 선택해 이동할 수도 있습니다.</p></> },
  { id: 'summary', title: '마무리', content: <p>마지막 영역까지 스크롤하면 마지막 목차가 선택됩니다.</p> }
]
const settings: readonly ScrollspySection[] = [
  { id: 'general', title: '일반', content: <><p>사이트 이름과 기본 정보를 확인합니다.</p><p>운영에 필요한 기본 설정을 한곳에 모읍니다.</p></> },
  { id: 'members', title: '회원', content: <><p>회원 접근과 역할 관련 설정을 확인합니다.</p><p>변경할 내용은 저장하기 전에 다시 살펴보세요.</p></> },
  { id: 'notification', title: '알림', content: <><p>알림 수신 방식과 관련 설정을 관리합니다.</p><p>중요한 안내는 사용자가 쉽게 찾을 수 있도록 표시합니다.</p></> },
  { id: 'security', title: '보안', content: <p>계정과 사이트의 보안 설정을 확인합니다.</p> }
]
const process: readonly ScrollspySection[] = [
  { id: 'prepare', title: '준비', content: <><p>필요한 자료와 작업 범위를 먼저 확인합니다.</p><p>작업을 시작하기 전에 준비 사항을 점검하세요.</p></> },
  { id: 'write', title: '작성', content: <><p>내용을 입력하고 관련 정보를 정리합니다.</p><p>읽는 사람이 이해하기 쉽게 간결하게 작성하세요.</p></> },
  { id: 'review', title: '검토', content: <><p>작성한 내용과 공개 범위를 확인합니다.</p><p>빠진 정보가 없는지 점검합니다.</p></> },
  { id: 'publish', title: '완료', content: <p>검토한 내용을 저장하고 결과를 확인합니다.</p> }
]

export function ScrollspyGuide() {
  return <div className="button-guide scrollspy-guide">
    <h4>가로 목차</h4><p>상단 목차에서 문서의 현재 위치를 확인합니다.</p><Scrollspy label="가로 목차" sections={overview} />
    <h4>세로 목차</h4><p>설정이나 도움말처럼 여러 주제를 나란히 탐색합니다.</p><Scrollspy label="설정 목차" sections={settings} variant="vertical" />
    <h4>단계별 안내</h4><p>번호를 표시해 작업 순서와 현재 위치를 함께 보여줍니다.</p><Scrollspy label="작업 단계" sections={process} variant="steps" />
    <h4>번호가 있는 문서 목차</h4><p>긴 문서를 구분된 항목으로 정리합니다.</p><Scrollspy label="문서 목차" sections={overview} variant="numbered" />
    <h4>간결한 구역 탐색</h4><p>작은 화면에서도 가로로 스크롤할 수 있는 목차를 제공합니다.</p><Scrollspy label="간결한 목차" sections={settings} variant="pills" />
  </div>
}
