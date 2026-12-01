import { Button } from './Button'
import { useToast } from './ToastContext'
import { ToastProvider } from './ToastProvider'

function ToastExamples() {
  const { showToast } = useToast()
  return <div className="button-guide toast-guide">
    <h4>상태별 토스트</h4><p>버튼을 눌러 화면 오른쪽 아래에 표시되는 알림을 확인하세요.</p>
    <div className="button-guide-row"><Button variant="secondary" onClick={() => showToast({ variant: 'info', title: '안내', description: '변경 사항을 확인해 주세요.' })}>안내</Button><Button variant="secondary" onClick={() => showToast({ variant: 'success', title: '저장 완료', description: '변경 사항을 저장했습니다.' })}>성공</Button><Button variant="secondary" onClick={() => showToast({ variant: 'warning', title: '확인이 필요합니다', description: '저장 공간이 부족합니다.' })}>주의</Button><Button variant="secondary" onClick={() => showToast({ variant: 'danger', title: '저장 실패', description: '잠시 후 다시 시도해 주세요.' })}>오류</Button></div>
    <h4>표시와 닫기</h4><p>안내와 성공 알림은 6초 후 사라지며, 주의와 오류는 직접 닫을 때까지 유지됩니다. 마우스를 올리거나 알림에 포커스하면 자동 닫기가 일시 중지됩니다.</p>
    <h4>접근성</h4><p>알림은 작업 결과를 알리는 용도로 사용합니다. 사용자의 필수 확인이 필요한 작업은 별도의 대화상자를 사용합니다.</p>
  </div>
}

export function ToastGuide() {
  return <ToastProvider><ToastExamples /></ToastProvider>
}
