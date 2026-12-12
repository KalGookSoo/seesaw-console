import { useState } from 'react'
import { Button } from './Button'
import { RoleManagementDialog } from './RoleManagementDialog'

const examples = {
  admin: { userName: '한하루', roles: ['ROLE_USER', 'ROLE_STAFF'], canManageManager: true, status: 204 },
  manager: { userName: '김민서', roles: ['ROLE_USER'], canManageManager: false, status: 204 },
  last: { userName: '이소라', roles: ['ROLE_USER', 'ROLE_MANAGER'], canManageManager: true, status: 409 },
} as const
type Example = keyof typeof examples

export function RoleManagementDialogGuide() {
  const [open, setOpen] = useState<Example | null>(null)
  const [message, setMessage] = useState('')
  const show = (example: Example) => { setMessage(''); setOpen(example) }
  const example = open && examples[open]
  return <div className="button-guide">
    <h4>최고관리자가 여는 경우</h4><p>관리자와 스태프 역할을 모두 부여하거나 회수할 수 있습니다.</p>
    <div className="button-guide-row"><Button size="small" onClick={() => show('admin')}>한하루 역할 관리</Button></div>
    <h4>사이트 관리자가 여는 경우</h4><p>스태프 역할만 바꿀 수 있습니다.</p>
    <div className="button-guide-row"><Button size="small" variant="secondary" onClick={() => show('manager')}>김민서 역할 관리</Button></div>
    <h4>회수할 수 없는 경우</h4><p>사이트의 마지막 관리자를 회수하면 대화상자 안에서 이유를 알려 줍니다.</p>
    <div className="button-guide-row"><Button size="small" variant="secondary" onClick={() => show('last')}>이소라 역할 관리</Button></div>
    <p role="status">{message || '역할은 예시 화면에서만 바뀌며 실제 계정에는 반영되지 않습니다.'}</p>
    {example && <RoleManagementDialog siteId="reading" siteName="대전 독서모임" userId={open} userName={example.userName} roles={[...example.roles]} canManageManager={example.canManageManager} send={async () => new Response(null, { status: example.status })} onClose={() => setOpen(null)} onChanged={(result) => { setMessage(`${example.userName}: ${result}`); setOpen(null) }} />}
  </div>
}
