import { AccountRoleManagement } from './AccountRoleManagement'

const accounts = [
  { id: 'a1', name: '김서연', username: 'seoyeon' }, { id: 'a2', name: '박지훈', username: 'jihoon' }, { id: 'a3', name: '이민지', username: 'minji' }, { id: 'a4', name: '정수빈', username: 'subin' }, { id: 'a5', name: '최하늘', username: 'haneul' }, { id: 'a6', name: '윤지우', username: 'jiwoo' },
]
const sites = [
  { id: 's1', name: '대전 독서모임', domain: 'reading.example.com' }, { id: 's2', name: '마을 기록', domain: 'archive.example.com' }, { id: 's3', name: '작은 도서관', domain: 'library.example.com' }, { id: 's4', name: '우리 동네', domain: 'town.example.com' }, { id: 's5', name: '함께 읽기', domain: 'books.example.com' }, { id: 's6', name: '문화 산책', domain: 'culture.example.com' },
]

export function AccountRoleManagementGuide() {
  return <div className="role-guide"><p>사이트나 계정을 기준으로 가입 관계를 선택하고 역할을 부여하는 예시입니다. 실제 API에는 연결되지 않습니다.</p><AccountRoleManagement accounts={accounts} sites={sites} memberships={[{ accountId: 'a1', siteId: 's1' }, { accountId: 'a3', siteId: 's1' }, { accountId: 'a4', siteId: 's1' }, { accountId: 'a5', siteId: 's1' }, { accountId: 'a6', siteId: 's1' }, { accountId: 'a1', siteId: 's2' }, { accountId: 'a2', siteId: 's2' }]} initialMappings={[{ accountId: 'a1', siteId: 's1', role: 'ROLE_MANAGER' }, { accountId: 'a2', siteId: 's2', role: 'ROLE_STAFF' }]} /><p>역할 선택과 부여는 예시이며, 실제 부여 가능 역할과 권한 검증은 서버 정책에 따릅니다.</p></div>
}
