import { useState } from 'react'
import { CategoryEditForm } from './CategoryEditForm'
import type { CategoryNode } from './CategoryMenuTree'
import { sampleCategories } from './guideSamples'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'
import { ToastProvider } from './ToastProvider'

const notice = sampleCategories[1].children[0]
const blank: CategoryNode = { id: 'new', name: '', type: 'BOARD', parentId: null, exposed: true, siteExposed: false, siteExposedOrder: 0, sequence: 0, description: null, url: '', children: [] }

export function CategoryEditFormGuide() {
  const [saved, setSaved] = useState(notice)
  const [revision, setRevision] = useState(0)
  const reset = () => setRevision((value) => value + 1)
  return <ToastProvider><div className="button-guide component-guide">
    <h4>카테고리 만들기와 수정</h4><p>유형은 만들 때만 고를 수 있고 수정할 때는 읽기 전용으로 보여 줍니다. 저장한 내용은 이 화면에만 반영됩니다.</p>
    <Tabs defaultValue="create">
      <TabsList aria-label="카테고리 폼 예시"><TabsTrigger value="create">새 카테고리</TabsTrigger><TabsTrigger value="edit">수정</TabsTrigger><TabsTrigger value="failed">저장 실패</TabsTrigger></TabsList>
      <TabsContent value="create"><CategoryEditForm key={revision} category={blank} typeEditable submitLabel="카테고리 만들기" onCancel={reset} onSave={async () => reset()} /></TabsContent>
      <TabsContent value="edit"><CategoryEditForm key={revision} category={saved} onCancel={reset} onSave={async (draft) => setSaved(draft)} /></TabsContent>
      <TabsContent value="failed"><CategoryEditForm key={revision} category={saved} onCancel={reset} onSave={async () => { throw new Error('같은 이름의 카테고리가 있습니다. 다른 이름을 입력해 주세요.') }} /></TabsContent>
    </Tabs>
  </div></ToastProvider>
}
