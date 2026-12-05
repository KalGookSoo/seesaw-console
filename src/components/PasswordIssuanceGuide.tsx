import { useState } from 'react'
import { Button } from './Button'
import { PasswordIssuanceResult } from './PasswordIssuanceResult'

export function PasswordIssuanceGuide() {
  const [visible, setVisible] = useState(true)
  return <div className="button-guide password-guide"><h4>패스워드 발급</h4><p>기존 계정의 패스워드 발급 결과를 확인하고 복사하는 예시입니다. 실제 발급이나 API 요청은 실행하지 않습니다.</p><div className="password-guide-preview">{visible ? <PasswordIssuanceResult username="example-user" password="example-only-123" onClose={() => setVisible(false)} /> : <div className="password-guide-closed"><p>예시 결과를 닫았습니다.</p><Button variant="secondary" onClick={() => setVisible(true)}>예시 다시 보기</Button></div>}</div><h4>사용 기준</h4><p>실제 발급은 시스템 관리자 권한과 서버 검증이 필요합니다. 패스워드 재발급에 따른 세션 처리와 최초 변경 강제는 백엔드 계약을 확인한 후 연결해야 합니다.</p></div>
}
