import { useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { FormField } from './FormField'

type SignInFormProps = {
  onSubmit: (credentials: { username: string; password: string }) => void
  pending?: boolean
  error?: string
}

export function SignInForm({ onSubmit, pending = false, error }: SignInFormProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const usernameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const previousError = useRef(error)
  const usernameError = submitted && !username.trim() ? '아이디를 입력해 주세요.' : undefined
  const passwordError = submitted && !password ? '패스워드를 입력해 주세요.' : error

  useEffect(() => {
    if (pending) return
    if (error && error !== previousError.current) passwordRef.current?.focus()
    previousError.current = error
  }, [error, pending])

  return <form className="sign-in-form" noValidate aria-label="Sign in" aria-busy={pending} onSubmit={(event) => {
    event.preventDefault()
    if (pending) return
    setSubmitted(true)
    if (!username.trim()) usernameRef.current?.focus()
    else if (!password) passwordRef.current?.focus()
    else onSubmit({ username: username.trim(), password })
  }}>
    <div className="sign-in-form-heading"><span className="sign-in-form-eyebrow">SEESAW WORKSPACE</span><h4>Sign in</h4><p>계정으로 워크스페이스에 접속하세요.</p></div>
    <div className="sign-in-form-fields">
      <FormField ref={usernameRef} label="아이디" name="username" autoComplete="username" placeholder="아이디를 입력하세요" required disabled={pending} value={username} onChange={(event) => setUsername(event.target.value)} error={usernameError} />
      <div className="sign-in-password"><FormField ref={passwordRef} label="패스워드" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="패스워드를 입력하세요" required disabled={pending} value={password} onChange={(event) => setPassword(event.target.value)} error={passwordError} />
        <button className="sign-in-password-toggle" type="button" disabled={pending} aria-label={showPassword ? '패스워드 숨기기' : '패스워드 보기'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{!showPassword && <path d="M4 4l16 16" />}</svg></button>
      </div>
    </div>
    {error && <span className="visually-hidden" role="alert">{error}</span>}
    <Button type="submit" block disabled={pending}>{pending ? '확인 중…' : 'Sign in'}</Button>
  </form>
}
