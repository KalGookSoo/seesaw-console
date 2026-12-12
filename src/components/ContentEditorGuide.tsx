import { useState } from 'react'
import { StaticContentArticles } from '../pages/StaticContentArticles'
import { createSampleArticles } from './guideSamples'
import { ToastProvider } from './ToastProvider'

const pages = [{ id: 'notice', name: '공지사항' }, { id: 'events', name: '모임 일정' }]

export function ContentEditorGuide() {
  const [send] = useState(createSampleArticles)
  return <div className="component-guide">
    <h4>블록으로 만드는 페이지</h4><p>실제 워크스페이스에서 쓰는 편집기입니다. 블록을 눌러 내용을 고치고, + 버튼으로 새 블록을 넣어 보세요. 고친 내용은 이 화면에만 남고 새로 고치면 처음으로 돌아갑니다.</p>
    <ToastProvider><StaticContentArticles siteId="example" categoryId="example" pages={pages} send={send} mapsClientId="" /></ToastProvider>
  </div>
}
