import { useId, useState } from 'react'
import { Button } from './Button'

type Props = { username: string; password: string; onClose: () => void }

export function PasswordIssuanceResult({ username, password, onClose }: Props) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle')
  async function copy() {
    try {
      await navigator.clipboard.writeText(password)
      setCopyStatus('success')
    } catch {
      setCopyStatus('error')
    }
  }
  return <section className="password-result" aria-labelledby={`${id}-title`}>
    <div className="password-result-header"><span className="password-result-icon" aria-hidden="true">✓</span><div><span className="password-result-eyebrow">TEMPORARY PASSWORD</span><h5 id={`${id}-title`}>임시 패스워드 발급 결과</h5><p><strong>{username}</strong> 계정의 발급 결과입니다.</p></div></div>
    <div className="password-result-note"><strong>전달 전 확인</strong><p>발급된 패스워드는 담당자가 직접 전달합니다. 최초 sign-in 시 변경이 필요한 흐름으로 설계되어 있습니다.</p></div>
    <label className="form-field-label" htmlFor={`${id}-password`}>임시 패스워드</label>
    <div className="password-result-controls"><input id={`${id}-password`} className="input password-result-input" type={visible ? 'text' : 'password'} value={password} readOnly autoComplete="off" /><Button variant="secondary" size="small" onClick={() => setVisible((value) => !value)}>{visible ? '숨기기' : '보기'}</Button><Button variant="secondary" size="small" onClick={copy}>복사</Button></div>
    <p className="password-result-status" role="status">{copyStatus === 'success' ? '클립보드에 복사했습니다.' : copyStatus === 'error' ? '복사하지 못했습니다. 패스워드를 표시한 뒤 직접 복사해 주세요.' : ''}</p>
    <div className="password-result-actions"><Button onClick={onClose}>확인</Button></div>
  </section>
}
