import type { ComponentPropsWithRef } from 'react'

type InputProps = ComponentPropsWithRef<'input'> & {
  invalid?: boolean
}

export function Input({ invalid = false, className = '', type = 'text', ...props }: InputProps) {
  return <input type={type} className={`input ${className}`.trim()} aria-invalid={invalid || undefined} {...props} />
}
