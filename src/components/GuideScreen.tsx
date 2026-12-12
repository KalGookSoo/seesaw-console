import { useState } from 'react'
import type { ReactNode } from 'react'

/** 예시 화면을 감싼다. 안에 있는 링크와 메뉴는 실제 워크스페이스로 이동하지 않고 안내만 보여 준다. */
export function GuideScreen({ label, children }: { label: string; children: ReactNode }) {
  const [notice, setNotice] = useState('')
  return <div className="guide-screen">
    <div role="group" aria-label={label} onClickCapture={(event) => {
      const link = (event.target as HTMLElement).closest('a, .workspace-menu-item')
      if (!link) return
      event.preventDefault()
      setNotice(`‘${(link.querySelector('strong, .ws-recent-title') ?? link).textContent?.replace(/[→↗]/g, '').trim()}’ 항목을 눌렀습니다. 예시 화면이라 이동하지 않습니다.`)
    }}>{children}</div>
    <p className="guide-screen-notice" role="status">{notice}</p>
  </div>
}
