import { GuideScreen } from './GuideScreen'
import { emptyOverview, failingOverview, sampleOverview } from './guideSamples'
import { GlobalOverview, SiteOverview } from './OperationOverview'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

export function DashboardSummaryGuide() {
  return <div className="button-guide component-guide">
    <h4>운영 현황</h4><p>최고관리자는 플랫폼 전체를, 사이트 운영자는 맡은 사이트의 현황을 봅니다. 숫자와 문의는 가상의 예시입니다.</p>
    <Tabs defaultValue="global">
      <TabsList aria-label="운영 현황 예시"><TabsTrigger value="global">전역</TabsTrigger><TabsTrigger value="site">사이트</TabsTrigger><TabsTrigger value="empty">접수 내용 없음</TabsTrigger><TabsTrigger value="failed">불러오기 실패</TabsTrigger></TabsList>
      <TabsContent value="global"><GuideScreen label="전역 운영 현황 예시"><GlobalOverview load={sampleOverview} /></GuideScreen></TabsContent>
      <TabsContent value="site"><GuideScreen label="사이트 운영 현황 예시"><SiteOverview siteId="reading" load={sampleOverview} /></GuideScreen></TabsContent>
      <TabsContent value="empty"><GuideScreen label="접수 내용이 없는 예시"><SiteOverview siteId="reading" load={emptyOverview} /></GuideScreen></TabsContent>
      <TabsContent value="failed"><GuideScreen label="불러오기에 실패한 예시"><SiteOverview siteId="reading" load={failingOverview} /></GuideScreen></TabsContent>
    </Tabs>
  </div>
}
