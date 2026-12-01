import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Input } from './Input'

type FormFieldProps = Omit<ComponentPropsWithRef<'input'>, 'id' | 'aria-invalid'> & {
  id?: string
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
}

export function FormField({ id, label, hint, error, required, disabled, 'aria-describedby': describedBy, ...props }: FormFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const description = [describedBy, hintId, errorId].filter(Boolean).join(' ') || undefined
  return <div className="form-field">
    <label className="form-field-label" htmlFor={inputId}>{label}{required && <span className="form-field-required" aria-hidden="true"> *</span>}</label>
    <Input id={inputId} required={required} disabled={disabled} invalid={Boolean(error)} aria-describedby={description} {...props} />
    {hint && <p id={hintId} className="form-field-hint">{hint}</p>}
    {error && <p id={errorId} className="form-field-error">{error}</p>}
  </div>
}
