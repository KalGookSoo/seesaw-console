import { CategoryMenuTree, type CategoryAccess, type CategoryNode } from './CategoryMenuTree'

const categories: CategoryNode[] = [
  { id: 'about', name: '소개', type: 'NONE', parentId: null, exposed: true, siteExposed: false, siteExposedOrder: 0, sequence: 0, description: '사이트 소개와 안내', url: '', children: [
    { id: 'welcome', name: '처음 오셨나요?', type: 'STATIC_CONTENT', parentId: 'about', exposed: true, siteExposed: true, siteExposedOrder: 1, sequence: 0, description: '사이트와 모임을 소개합니다.', url: '', children: [] },
    { id: 'guide', name: '이용 안내', type: 'STATIC_CONTENT', parentId: 'about', exposed: false, siteExposed: false, siteExposedOrder: 0, sequence: 1, description: null, url: '', children: [] },
  ] },
  { id: 'community', name: '커뮤니티', type: 'NONE', parentId: null, exposed: true, siteExposed: false, siteExposedOrder: 0, sequence: 1, description: '함께 나누는 이야기', url: '', children: [
    { id: 'notice', name: '공지사항', type: 'BOARD', parentId: 'community', exposed: true, siteExposed: true, siteExposedOrder: 2, sequence: 0, description: '새로운 소식을 전합니다.', url: '', children: [] },
    { id: 'stories', name: '활동 이야기', type: 'BOARD', parentId: 'community', exposed: true, siteExposed: false, siteExposedOrder: 0, sequence: 1, description: null, url: '', children: [] },
  ] },
  { id: 'events', name: '모임 일정', type: 'SCHEDULE', parentId: null, exposed: true, siteExposed: true, siteExposedOrder: 3, sequence: 2, description: '예정된 모임을 확인합니다.', url: '', children: [] },
]
const accessByCategory: Record<string, CategoryAccess> = { notice: { userRead: true, userCreate: false, anonymousRead: true }, stories: { userRead: false, userCreate: true, anonymousRead: false } }

export function CategoryMenuTreeGuide() {
  return <div className="button-guide category-tree-guide"><h4>카테고리와 메뉴 구조</h4><p>사이트별 카테고리 계층을 탐색하고 선택한 항목의 설정을 확인합니다. 공지사항과 활동 이야기의 접근 권한은 가상의 예시입니다.</p><CategoryMenuTree categories={categories} accessByCategory={accessByCategory} /><h4>등록된 항목이 없는 경우</h4><p>새 사이트처럼 카테고리가 비어 있는 상태입니다.</p><CategoryMenuTree categories={[]} /></div>
}
