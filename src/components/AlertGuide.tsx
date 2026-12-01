import { useEffect, useRef, useState } from 'react'
import { Alert } from './Alert'
import { Button } from './Button'

export function AlertGuide() {
  const [visible, setVisible] = useState(true)
  const [closing, setClosing] = useState(false)
  const restoreRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(() => { setVisible(false); setClosing(false) }, 160)
    return () => window.clearTimeout(timer)
  }, [closing])

  function dismiss() {
    setClosing(true)
    restoreRef.current?.focus()
  }

  return <div className="button-guide alert-guide">
    <h4>의미에 따른 알림</h4>
    <p>색상과 아이콘뿐 아니라 제목과 내용으로 상황을 설명합니다.</p>
    <div className="alert-guide-stack">
      <Alert variant="info" title="안내">사이트 설정은 저장한 후 적용됩니다.</Alert>
      <Alert variant="success" title="저장 완료">사이트 정보가 변경되었습니다.</Alert>
      <Alert variant="warning" title="저장 공간 확인 필요">사용 가능한 공간이 얼마 남지 않았습니다. 불필요한 파일을 정리해 주세요.</Alert>
      <Alert variant="danger" title="저장하지 못했습니다">입력 내용을 확인한 후 다시 시도해 주세요.</Alert>
    </div>
    <h4>간결한 알림</h4>
    <p>추가 설명이 필요하지 않을 때는 제목만 표시할 수 있습니다.</p>
    <div className="alert-guide-stack"><Alert title="변경 사항을 임시 저장했습니다." /></div>
    <h4>관련 동작</h4>
    <p>사용자가 다음 행동을 취할 수 있도록 알림에 동작을 함께 제공합니다.</p>
    <div className="alert-guide-stack"><Alert variant="warning" title="게시 전 확인이 필요합니다" action={<Button variant="outline" size="small">설정 확인</Button>}>공개 설정을 확인한 뒤 게시해 주세요.</Alert></div>
    <h4>닫을 수 있는 알림</h4>
    <p>닫은 알림은 아래 버튼으로 다시 확인할 수 있습니다.</p>
    <div className="alert-guide-stack">{visible && <Alert title="새로운 관리 기능 안내" className={closing ? 'alert--leaving' : undefined} aria-hidden={closing || undefined} inert={closing} onDismiss={dismiss}>워크스페이스에서 사이트를 관리할 수 있습니다.</Alert>}<div><button ref={restoreRef} type="button" className="button button--secondary button--small" onClick={() => { setClosing(false); setVisible(true) }}>알림 다시 표시</button></div></div>
    <h4>스크린리더 안내</h4>
    <p>일반 안내는 자동으로 읽지 않습니다. 작업 결과처럼 새로 발생한 메시지에만 status를, 즉시 알려야 하는 오류에만 alert 역할을 사용합니다.</p>
  </div>
}
