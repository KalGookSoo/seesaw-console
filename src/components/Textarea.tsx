import type { ComponentPropsWithRef } from 'react'

type TextareaProps = ComponentPropsWithRef<'textarea'> & { invalid?: boolean }

export function Textarea({ invalid = false, className = '', ...props }: TextareaProps) {
  return <textarea className={`input textarea ${className}`.trim()} aria-invalid={invalid || undefined} {...props} />
}
