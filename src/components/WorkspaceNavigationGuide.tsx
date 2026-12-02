import { useState } from 'react'
import { WorkspaceNavigation } from './WorkspaceNavigation'

export function WorkspaceNavigationGuide() {
  const [global, setGlobal] = useState('sites')
  const [site, setSite] = useState('select')
  return <div className="workspace-guide"><h4>최고관리자 · 전역 워크스페이스</h4><p>사이트와 계정 관리 메뉴를 사이트별 작업과 구분합니다.</p><WorkspaceNavigation scope="global" active={global} onNavigate={setGlobal} /><h4>사이트 워크스페이스</h4><p>선택한 사이트의 작업을 표시합니다. 유즈케이스에 없는 기능은 예정으로 표시합니다.</p><WorkspaceNavigation scope="site" siteName="대전 독서모임" active={site} onNavigate={setSite} /><p className="workspace-guide-note">메뉴는 구조를 확인하기 위한 예시입니다. 실제 이동과 권한은 연결되어 있지 않습니다.</p></div>
}
