import type { ComponentPropsWithRef } from 'react'

type InputProps = ComponentPropsWithRef<'input'> & {
  invalid?: boolean
}

export function Input({ invalid = false, className = '', type = 'text', ...props }: InputProps) {
  const appearance = type === 'checkbox' || type === 'radio' ? 'input-choice'
    : type === 'range' ? 'input-range'
    : type === 'color' ? 'input-color'
    : type === 'hidden' ? ''
    : type === 'button' || type === 'submit' || type === 'reset' || type === 'image' ? ''
    : 'input'
  return <input type={type} className={`${appearance} ${className}`.trim()} aria-invalid={invalid || undefined} {...props} />
}
