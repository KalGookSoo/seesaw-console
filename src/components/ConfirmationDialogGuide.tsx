import { useEffect, useState } from 'react'
import { Button } from './Button'
import { ConfirmationDialog } from './ConfirmationDialog'

type Example = 'publish' | 'delete' | 'failure'
const examples: Record<Example, { title: string; description: string; confirmLabel: string; variant: 'primary' | 'danger'; done: string }> = {
  publish: { title: '공지사항을 공개할까요?', description: '공개하면 사이트를 방문한 누구나 볼 수 있습니다. 언제든 다시 숨길 수 있습니다.', confirmLabel: '공개하기', variant: 'primary', done: '공지사항을 공개했습니다.' },
  delete: { title: '‘활동 이야기’를 삭제할까요?', description: '이 카테고리에 있는 글 12개도 함께 삭제되며 되돌릴 수 없습니다.', confirmLabel: '삭제', variant: 'danger', done: '‘활동 이야기’를 삭제했습니다.' },
  failure: { title: '‘소개’를 삭제할까요?', description: '카테고리를 삭제하면 되돌릴 수 없습니다.', confirmLabel: '삭제', variant: 'danger', done: '' },
}

export function ConfirmationDialogGuide() {
  const [example, setExample] = useState<Example | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!pending || !example) return
    const timer = window.setTimeout(() => {
      setPending(false)
      if (example === 'failure') { setError('하위 카테고리가 남아 있어 삭제할 수 없습니다. 하위 카테고리를 먼저 삭제해 주세요.'); return }
      setMessage(examples[example].done)
      setExample(null)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [pending, example])
  const open = (next: Example) => { setError(''); setMessage(''); setExample(next) }
  return <div className="button-guide">
    <h4>일반 확인</h4><p>되돌릴 수 있지만 결과가 바로 드러나는 작업에 사용합니다.</p>
    <div className="button-guide-row"><Button size="small" onClick={() => open('publish')}>공지사항 공개</Button></div>
    <h4>위험한 작업 확인</h4><p>삭제 대상과 함께 사라지는 내용을 알려 주고 위험 버튼을 사용합니다.</p>
    <div className="button-guide-row"><Button size="small" variant="outline-danger" onClick={() => open('delete')}>카테고리 삭제</Button></div>
    <h4>처리하지 못한 경우</h4><p>대화상자를 닫지 않고 이유와 해결 방법을 안내합니다.</p>
    <div className="button-guide-row"><Button size="small" variant="outline-danger" onClick={() => open('failure')}>삭제 실패 보기</Button></div>
    <p role="status">{message}</p>
    {example && <ConfirmationDialog open title={examples[example].title} description={examples[example].description} confirmLabel={examples[example].confirmLabel} variant={examples[example].variant} pending={pending} error={error} onOpenChange={() => setExample(null)} onConfirm={() => { setError(''); setPending(true) }} />}
  </div>
}
