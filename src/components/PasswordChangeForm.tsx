import { useRef, useState } from 'react'
import { Button } from './Button'
import { FormField } from './FormField'

type Passwords = { currentPassword: string; newPassword: string }
type Props = { onSubmit: (values: Passwords) => void; onCancel?: () => void; pending?: boolean; error?: string }

export function PasswordChangeForm({ onSubmit, onCancel, pending = false, error }: Props) {
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirmation: '' })
  const [visible, setVisible] = useState({ currentPassword: false, newPassword: false, confirmation: false })
  const [submitted, setSubmitted] = useState(false)
  const currentRef = useRef<HTMLInputElement>(null)
  const newRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLInputElement>(null)
  const errors = {
    currentPassword: submitted && !values.currentPassword ? '현재 패스워드를 입력해 주세요.' : error,
    newPassword: submitted && !values.newPassword ? '새 패스워드를 입력해 주세요.' : undefined,
    confirmation: submitted && !values.confirmation ? '새 패스워드를 다시 입력해 주세요.' : submitted && values.newPassword !== values.confirmation ? '새 패스워드가 일치하지 않습니다.' : undefined,
  }
  const field = (key: keyof typeof values, label: string, ref: React.RefObject<HTMLInputElement | null>, autoComplete: string) => <div className="sign-in-password"><FormField ref={ref} label={label} name={key} type={visible[key] ? 'text' : 'password'} autoComplete={autoComplete} placeholder={key === 'confirmation' ? '새 패스워드를 다시 입력하세요' : `${label}를 입력하세요`} required disabled={pending} value={values[key]} onChange={(event) => setValues({ ...values, [key]: event.target.value })} error={errors[key]} /><button className="sign-in-password-toggle" type="button" disabled={pending} aria-label={`${label} ${visible[key] ? '숨기기' : '보기'}`} aria-pressed={visible[key]} onClick={() => setVisible({ ...visible, [key]: !visible[key] })}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{!visible[key] && <path d="M4 4l16 16" />}</svg></button></div>
  return <form className="sign-in-form password-change-form" aria-label="패스워드 변경" aria-busy={pending} noValidate onSubmit={(event) => { event.preventDefault(); if (pending) return; setSubmitted(true); if (!values.currentPassword) currentRef.current?.focus(); else if (!values.newPassword) newRef.current?.focus(); else if (!values.confirmation || values.newPassword !== values.confirmation) confirmRef.current?.focus(); else { onSubmit({ currentPassword: values.currentPassword, newPassword: values.newPassword }) } }}><div className="sign-in-form-heading"><span className="sign-in-form-eyebrow">ACCOUNT SECURITY</span><h4>패스워드 변경</h4><p>변경 후에는 새 패스워드로 다시 sign-in합니다.</p></div><div className="sign-in-form-fields">{field('currentPassword', '현재 패스워드', currentRef, 'current-password')}{field('newPassword', '새 패스워드', newRef, 'new-password')}{field('confirmation', '새 패스워드 확인', confirmRef, 'new-password')}</div>{error && <span className="visually-hidden" role="alert">{error}</span>}<div className="password-change-actions">{onCancel && <Button variant="secondary" disabled={pending} onClick={onCancel}>취소</Button>}<Button type="submit" disabled={pending}>{pending ? '변경 중…' : '패스워드 변경'}</Button></div></form>
}
