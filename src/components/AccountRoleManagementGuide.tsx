import { AccountRoleManagement } from './AccountRoleManagement'

const accounts = [
  { id: 'a1', name: '김서연', username: 'seoyeon' }, { id: 'a2', name: '박지훈', username: 'jihoon' }, { id: 'a3', name: '이민지', username: 'minji' }, { id: 'a4', name: '정수빈', username: 'subin' }, { id: 'a5', name: '최하늘', username: 'haneul' }, { id: 'a6', name: '윤지우', username: 'jiwoo' }
]
const sites = [
  { id: 's1', name: '대전 독서모임', domain: 'reading.example.com' }, { id: 's2', name: '마을 기록', domain: 'archive.example.com' }, { id: 's3', name: '작은 도서관', domain: 'library.example.com' }, { id: 's4', name: '우리 동네', domain: 'town.example.com' }, { id: 's5', name: '함께 읽기', domain: 'books.example.com' }, { id: 's6', name: '문화 산책', domain: 'culture.example.com' }
]

export function AccountRoleManagementGuide() {
  return <div className="role-guide"><p>선택한 사이트에 가입된 회원에게 관리자 권한을 부여하는 흐름입니다. 데이터와 동작은 스타일 가이드 예시입니다.</p><AccountRoleManagement accounts={accounts} sites={sites} memberships={[{ accountId: 'a1', siteId: 's1' }, { accountId: 'a3', siteId: 's1' }, { accountId: 'a4', siteId: 's1' }, { accountId: 'a5', siteId: 's1' }, { accountId: 'a6', siteId: 's1' }, { accountId: 'a2', siteId: 's2' }]} initialMappings={[{ accountId: 'a1', siteId: 's1' }, { accountId: 'a2', siteId: 's2' }]} /><p>권한 회수와 하위 역할은 정책 확정 전이며, 실제 계정 검색·권한 부여 API는 연결되어 있지 않습니다.</p></div>
}
