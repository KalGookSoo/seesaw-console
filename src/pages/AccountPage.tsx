import { Navigate } from 'react-router'
import { useSession } from '../auth/session'

export function AccountPage() {
  const { user, status, restore } = useSession()
  if (status === 'loading') return <main className="public-placeholder"><p role="status">계정 정보를 확인하고 있습니다.</p></main>
  if (status === 'error') return <main className="public-placeholder"><h2>계정 정보를 확인하지 못했습니다</h2><button type="button" className="button button--secondary button--medium" onClick={() => void restore()}>다시 시도</button></main>
  if (!user) return <Navigate to="/sign-in" replace />
  return <main className="public-placeholder account-page"><span className="sign-in-form-eyebrow">MY ACCOUNT</span><h2>내 정보</h2><dl><div><dt>아이디</dt><dd>{user.username}</dd></div><div><dt>이메일</dt><dd>{user.email || '등록된 이메일이 없습니다.'}</dd></div><div><dt>권한</dt><dd>{user.authorities.includes('ROLE_ADMIN') ? '최고관리자' : '사이트별 권한은 워크스페이스에서 확인할 수 있습니다.'}</dd></div></dl></main>
}
