import { BusinessInquiryForm } from './BusinessInquiryForm'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

export function BusinessInquiryFormGuide() {
  return <div className="button-guide component-guide">
    <h4>문의 작성</h4><p>로그인 없이 문의를 남기는 폼입니다. 이 예시에서 보낸 내용은 어디에도 전송되지 않습니다. 실제 문의는 문의 페이지에서 남겨 주세요.</p>
    <Tabs defaultValue="success">
      <TabsList aria-label="문의 폼 예시"><TabsTrigger value="success">접수되는 경우</TabsTrigger><TabsTrigger value="limited">접수가 제한된 경우</TabsTrigger></TabsList>
      <TabsContent value="success"><BusinessInquiryForm send={async () => new Response(null, { status: 201 })} /></TabsContent>
      <TabsContent value="limited"><BusinessInquiryForm send={async () => new Response(null, { status: 429 })} /></TabsContent>
    </Tabs>
  </div>
}
