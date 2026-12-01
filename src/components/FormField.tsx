import * as Popover from '@radix-ui/react-popover'
import { useId, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Input } from './Input'

type FormFieldProps = Omit<ComponentPropsWithRef<'input'>, 'id' | 'aria-invalid'> & {
  id?: string
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
}

export function FormField({ id, label, hint, error, required, disabled, onFocus, onBlur, 'aria-describedby': describedBy, ...props }: FormFieldProps) {
  const generatedId = useId()
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const inputId = id ?? generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const description = [describedBy, hintId, errorId].filter(Boolean).join(' ') || undefined
  const open = Boolean(error) && focused && !dismissed && !disabled
  return <div className="form-field">
    <label className="form-field-label" htmlFor={inputId}>{label}{required && <span className="form-field-required" aria-hidden="true"> *</span>}</label>
    <Popover.Root open={open} onOpenChange={(next) => { if (!next) setDismissed(true) }}>
      <Popover.Anchor asChild><Input id={inputId} required={required} disabled={disabled} invalid={Boolean(error)} aria-describedby={description}
        onFocus={(event) => { setFocused(true); setDismissed(false); onFocus?.(event) }}
        onBlur={(event) => { setFocused(false); onBlur?.(event) }} {...props} /></Popover.Anchor>
      <Popover.Portal><Popover.Content className="field-error-popover" side="bottom" align="start" sideOffset={8} collisionPadding={12}
        onOpenAutoFocus={(event) => event.preventDefault()} onCloseAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => { if (event.target instanceof HTMLElement && event.target.id === inputId) event.preventDefault() }} aria-hidden="true">
        <span aria-hidden="true">!</span>{error}<Popover.Arrow className="field-error-arrow" />
      </Popover.Content></Popover.Portal>
    </Popover.Root>
    {hint && <p id={hintId} className="form-field-hint">{hint}</p>}
    {error && <span id={errorId} className="visually-hidden">{error}</span>}
  </div>
}
