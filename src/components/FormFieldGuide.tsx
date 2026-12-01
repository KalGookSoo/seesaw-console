import { useRef, useState } from 'react'
import { Button } from './Button'
import { FormField } from './FormField'

export function FormFieldGuide() {
  const [username, setUsername] = useState('')
  const [touched, setTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  return <div className="button-guide form-field-guide">
    <h4>입력 필드</h4><p>라벨과 입력란, 도움말과 오류 메시지를 함께 제공합니다.</p>
    <div className="form-field-examples">
      <FormField label="사이트 이름" placeholder="사이트 이름을 입력하세요" hint="사이트를 구분하기 쉬운 이름을 사용하세요." required />
      <FormField label="아이디" placeholder="아이디를 입력하세요" value={username} onChange={(event) => setUsername(event.target.value)} onBlur={() => setTouched(true)} error={touched && !username.trim() ? '아이디를 입력해 주세요.' : undefined} hint="입력란을 벗어나면 확인합니다." required />
      <FormField label="이메일" type="email" placeholder="name@example.com" error="올바른 이메일 주소를 입력해 주세요." defaultValue="seesaw@" />
      <FormField label="사이트 코드" defaultValue="seesaw" readOnly hint="사이트 코드는 변경할 수 없습니다." />
      <FormField label="비활성 필드" placeholder="입력할 수 없습니다" disabled />
    </div>
    <h4 className="form-field-demo-title">제출 시 오류 안내</h4><p>필수 항목이 비어 있으면 첫 번째 오류 필드로 이동합니다.</p>
    <form className="form-field-demo" noValidate onSubmit={(event) => {
      event.preventDefault()
      setSubmitted(true)
      if (!formName.trim()) nameRef.current?.focus()
      else if (!formEmail.trim()) emailRef.current?.focus()
    }}>
      <FormField ref={nameRef} label="담당자 이름" value={formName} onChange={(event) => setFormName(event.target.value)} error={submitted && !formName.trim() ? '담당자 이름을 입력해 주세요.' : undefined} required />
      <FormField ref={emailRef} label="연락처 이메일" type="email" value={formEmail} onChange={(event) => setFormEmail(event.target.value)} error={submitted && !formEmail.trim() ? '이메일을 입력해 주세요.' : undefined} required />
      <Button type="submit">확인</Button>
    </form>
  </div>
}
