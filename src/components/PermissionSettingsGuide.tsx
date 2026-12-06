import { useState } from 'react'
import type { CategoryAccess } from './CategoryMenuTree'
import { PermissionSettings } from './PermissionSettings'

export function PermissionSettingsGuide() {
  const [notice, setNotice] = useState<CategoryAccess>({ userRead: true, userCreate: false, anonymousRead: true })
  const [consultation, setConsultation] = useState<CategoryAccess>({ userRead: false, userCreate: true, anonymousRead: false })
  return <div className="button-guide permission-guide"><h4>카테고리 권한 설정</h4><p>역할별 권한과 적용 범위를 살펴보고 예시 값을 변경해 보세요. 실제 데이터는 변경되지 않습니다.</p><PermissionSettings categoryName="공지사항" value={notice} onSave={setNotice} /><h4>상담 창구 예시</h4><p>회원은 본인 글만 확인하고 관리자는 전체 상담을 운영하는 예시입니다.</p><PermissionSettings categoryName="1:1 문의" value={consultation} onSave={setConsultation} /></div>
}
