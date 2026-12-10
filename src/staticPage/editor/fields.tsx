import { useId } from 'react'
import type { ReactNode } from 'react'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { Switch } from '../../components/Switch'
import { isAllowedHref } from './registry'

export function Field({ label, children, hint }: { label: string; children: (id: string) => ReactNode; hint?: string }) {
  const id = useId()
  return <div className="sp-field"><label className="form-field-label" htmlFor={id}>{label}</label>{children(id)}{hint && <p className="sp-field-hint">{hint}</p>}</div>
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return <div className="sp-field"><span className="form-field-label">{label}</span><div className="sp-segmented" role="group" aria-label={label}>{options.map((option) => <Button key={option.value} size="small" variant={option.value === value ? 'primary' : 'secondary'} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>{option.label}</Button>)}</div></div>
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId()
  return <div className="sp-toggle"><label htmlFor={id}>{label}</label><Switch id={id} checked={checked} onChange={(event) => onChange(event.target.checked)} /></div>
}

export function HrefField({ label = '링크 URL', value, onChange }: { label?: string; value: string; onChange: (value: string) => void }) {
  const invalid = !isAllowedHref(value.trim())
  return <Field label={label} hint={invalid ? 'http·https 주소, tel:, mailto: 형식만 사용할 수 있습니다.' : 'http·https 주소, tel:전화번호, mailto:메일주소'}>{(id) => <Input id={id} value={value} invalid={invalid} placeholder="https://" onChange={(event) => onChange(event.target.value)} />}</Field>
}

