import { CategoryHomePreview } from './CategoryHomePreview'
import { sampleCategories } from './guideSamples'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

export function CategoryHomePreviewGuide() {
  return <div className="button-guide component-guide">
    <h4>메인 화면 순서 미리보기</h4><p>왼쪽에서 순서를 바꾸면 오른쪽 사이트 메인 화면에 바로 나타납니다.</p>
    <Tabs defaultValue="items">
      <TabsList aria-label="카테고리 홈 미리보기 예시"><TabsTrigger value="items">노출 항목 있음</TabsTrigger><TabsTrigger value="empty">노출 항목 없음</TabsTrigger></TabsList>
      <TabsContent value="items"><CategoryHomePreview categories={sampleCategories} siteName="대전 독서모임" /></TabsContent>
      <TabsContent value="empty"><CategoryHomePreview categories={[]} siteName="마을 기록" /></TabsContent>
    </Tabs>
  </div>
}
