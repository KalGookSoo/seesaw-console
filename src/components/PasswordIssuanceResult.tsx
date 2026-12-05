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
    <div className="password-result-header"><span className="password-result-icon" aria-hidden="true">✓</span><div><span className="password-result-eyebrow">PASSWORD ISSUED</span><h5 id={`${id}-title`}>패스워드가 발급되었습니다</h5><p><strong>{username}</strong> 계정에 전달해 주세요.</p></div></div>
    <div className="password-result-note"><strong>전달 전 확인</strong><p>발급된 패스워드는 담당자가 직접 전달해 주세요.</p></div>
    <label className="form-field-label" htmlFor={`${id}-password`}>발급된 패스워드</label>
    <div className="password-result-controls"><div className="password-result-input-wrap"><input id={`${id}-password`} className="input password-result-input" type={visible ? 'text' : 'password'} value={password} readOnly autoComplete="off" /><button type="button" className="password-result-toggle" aria-label={visible ? '패스워드 숨기기' : '패스워드 보기'} aria-pressed={visible} onClick={() => setVisible((value) => !value)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{!visible && <path d="M4 4l16 16" />}</svg></button></div><Button variant="secondary" size="small" onClick={copy}>복사</Button></div>
    <p className="password-result-status" role="status">{copyStatus === 'success' ? '클립보드에 복사했습니다.' : copyStatus === 'error' ? '복사하지 못했습니다. 패스워드를 표시한 뒤 직접 복사해 주세요.' : ''}</p>
    <div className="password-result-actions"><Button onClick={onClose}>확인</Button></div>
  </section>
}
