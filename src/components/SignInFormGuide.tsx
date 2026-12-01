import { useState } from 'react'
import { SignInForm } from './SignInForm'

export function SignInFormGuide() {
  const [result, setResult] = useState(false)
  return <div className="button-guide sign-in-guide">
    <h4>Sign in 폼</h4><p>아이디와 패스워드를 입력하고 제출하면 필수 항목을 확인합니다. 이 예시는 실제 인증을 수행하지 않습니다.</p>
    <div className="sign-in-guide-preview"><SignInForm onSubmit={() => setResult(true)} />{result && <p className="sign-in-guide-result" role="status">입력이 확인되었습니다. 실제 로그인 요청은 전송하지 않았습니다.</p>}</div>
    <h4>인증 실패</h4><p>실패 원인은 계정 존재 여부를 구분하지 않고 패스워드 입력에 포커스하면 기존 오류 팝오버로 안내합니다.</p>
    <div className="sign-in-guide-preview"><SignInForm error="아이디 또는 패스워드를 확인해 주세요." onSubmit={() => {}} /></div>
    <h4>제출 중</h4><p>처리 중에는 중복 제출을 방지합니다.</p>
    <div className="sign-in-guide-preview"><SignInForm pending onSubmit={() => {}} /></div>
  </div>
}
