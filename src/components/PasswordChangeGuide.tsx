import { useState } from 'react'
import { Button } from './Button'
import { PasswordChangeForm } from './PasswordChangeForm'

export function PasswordChangeGuide() {
  const [step, setStep] = useState<'recommendation' | 'change' | 'later' | 'done'>('recommendation')
  return <div className="button-guide password-change-guide"><h4>Sign in 후 변경 권고</h4><p>매 sign-in 후 표시하는 가상 흐름입니다. 패스워드를 변경하지 않고 계속할 수 있습니다.</p><div className="password-change-preview">{step === 'recommendation' ? <section className="password-recommendation"><span className="password-recommendation-icon" aria-hidden="true">✦</span><span className="sign-in-form-eyebrow">ACCOUNT SECURITY</span><h5>패스워드를 확인해 주세요</h5><p>발급받은 패스워드를 사용 중이라면 새로운 패스워드로 변경하는 것을 권장합니다.</p><div className="password-recommendation-actions"><Button onClick={() => setStep('change')}>패스워드 변경</Button><Button variant="secondary" onClick={() => setStep('later')}>나중에</Button></div></section> : step === 'change' ? <PasswordChangeForm onCancel={() => setStep('recommendation')} onSubmit={() => setStep('done')} /> : <section className="password-recommendation"><span className="sign-in-form-eyebrow">EXAMPLE ONLY</span><h5>{step === 'done' ? '변경 완료 예시' : '나중에 변경'}</h5><p>{step === 'done' ? '실제 변경 요청은 전송하지 않았습니다. 실제 서비스에서는 다시 sign-in합니다.' : '실제 서비스에서는 워크스페이스로 계속 이동합니다.'}</p><Button variant="secondary" onClick={() => setStep('recommendation')}>예시 다시 보기</Button></section>}</div><h4>제출 중</h4><p>중복 제출을 막는 상태입니다.</p><div className="password-change-preview"><PasswordChangeForm pending onSubmit={() => {}} /></div></div>
}
