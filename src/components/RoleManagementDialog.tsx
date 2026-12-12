import { useState } from 'react'
import { useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Button } from './Button'
import { Modal, ModalContent, ModalDescription, ModalTitle } from './Modal'

type Role = 'ROLE_MANAGER' | 'ROLE_STAFF'
const descriptions: Record<Role, string> = { ROLE_MANAGER: '사이트 설정, 카테고리와 운영 스태프를 관리합니다.', ROLE_STAFF: '관리자가 설정한 범위에서 사이트 콘텐츠를 운영합니다.' }
const names: Record<Role, string> = { ROLE_MANAGER: '관리자', ROLE_STAFF: '스태프' }
export function RoleManagementDialog({ siteId, siteName, userId, userName, roles, canManageManager, send = request, onClose, onChanged }: { siteId: string; siteName: string; userId: string; userName: string; roles: string[]; canManageManager: boolean; /** 스타일 가이드에서는 서버 대신 예시 응답을 넣는다. */ send?: typeof request; onClose: () => void; onChanged: (message: string) => void }) {
  const [role, setRole] = useState<Role>('ROLE_STAFF')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const { setUser } = useSession()
  const navigate = useNavigate()
  const selectedRoles: Role[] = canManageManager ? ['ROLE_MANAGER', 'ROLE_STAFF'] : ['ROLE_STAFF']
  const revoke = roles.includes(role)
  async function submit() {
    if (pending) return
    setPending(true); setError('')
    try {
      const response = await send(`/sites/${encodeURIComponent(siteId)}/members/${encodeURIComponent(userId)}/${role === 'ROLE_MANAGER' ? 'manager' : 'staff'}`, { method: revoke ? 'DELETE' : 'PUT' })
      if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!response.ok) {
        let message = ''
        if (response.status === 409 && !(role === 'ROLE_MANAGER' && revoke)) { try { message = (await response.json() as { message?: string }).message ?? '' } catch { /* 기본 안내 사용 */ } }
        setError(response.status === 403 ? '이 역할을 변경할 권한이 없습니다.' : response.status === 404 ? '사이트 또는 계정을 찾을 수 없습니다.' : response.status === 409 ? message || (role === 'ROLE_MANAGER' && revoke ? '마지막 관리자는 회수할 수 없습니다. 다른 관리자를 먼저 지정해 주세요.' : '사이트 회원 상태를 확인해 주세요.') : '변경 결과를 확인하지 못했습니다. 목록을 다시 확인해 주세요.')
        return
      }
      onChanged(`${names[role]} 역할을 ${revoke ? '회수' : '부여'}했습니다.`)
    } catch { setError('변경 결과를 확인하지 못했습니다. 연결 상태와 역할을 확인해 주세요.') }
    finally { setPending(false) }
  }
  return <Modal open onOpenChange={(open) => { if (!open && !pending) onClose() }}><ModalContent className="role-management-dialog" size="small" onInteractOutside={(event) => { if (pending) event.preventDefault() }} onEscapeKeyDown={(event) => { if (pending) event.preventDefault() }}><ModalTitle>역할 관리</ModalTitle><ModalDescription>{siteName} · {userName} 계정의 역할을 선택하세요. 일반 회원 자격은 유지됩니다.</ModalDescription><fieldset className="role-options role-management-options"><legend>변경할 역할</legend>{selectedRoles.map((option) => <label className="role-option" key={option}><input type="radio" name="managed-role" checked={role === option} onChange={() => { setRole(option); setError('') }} disabled={pending} /><span><strong>{names[option]}</strong><small>{descriptions[option]}</small></span><small>{roles.includes(option) ? '부여됨' : '미부여'}</small></label>)}</fieldset><p className="role-policy-note">{revoke ? '회수하면 이 계정의 모든 백오피스 세션이 종료됩니다. 웹 세션은 유지됩니다.' : '부여한 역할은 새로 로그인하거나 토큰을 갱신할 때 반영됩니다.'}</p>{error && <p role="alert">{error}</p>}<div className="modal-actions"><Button size="small" disabled={pending} onClick={() => void submit()}>{pending ? '처리 중…' : `${names[role]} ${revoke ? '회수' : '부여'}하기`}</Button></div></ModalContent></Modal>
}
