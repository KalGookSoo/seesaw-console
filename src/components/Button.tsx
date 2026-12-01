import type { ComponentPropsWithoutRef } from 'react'

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'medium' | 'small'
}

export function Button({ variant = 'primary', size = 'medium', type = 'button', className = '', ...props }: ButtonProps) {
  return <button type={type} className={`button button--${variant} button--${size} ${className}`.trim()} {...props} />
}
