import { CategoryMenuTree, type CategoryAccess } from './CategoryMenuTree'
import { sampleCategories } from './guideSamples'

const accessByCategory: Record<string, CategoryAccess> = { notice: { userRead: true, userCreate: false, anonymousRead: true }, stories: { userRead: false, userCreate: true, anonymousRead: false } }

export function CategoryMenuTreeGuide() {
  return <div className="button-guide category-tree-guide"><h4>카테고리와 메뉴 구조</h4><p>사이트별 카테고리 계층을 탐색하고 선택한 항목의 설정을 확인합니다. 공지사항과 활동 이야기의 접근 권한은 가상의 예시입니다.</p><CategoryMenuTree categories={sampleCategories} accessByCategory={accessByCategory} /><h4>등록된 항목이 없는 경우</h4><p>새 사이트처럼 카테고리가 비어 있는 상태입니다.</p><CategoryMenuTree categories={[]} /></div>
}
