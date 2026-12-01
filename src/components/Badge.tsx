import type { ComponentPropsWithoutRef } from 'react'

type BadgeProps = ComponentPropsWithoutRef<'span'> & {
  variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger'
  dot?: boolean
}

export function Badge({ variant = 'neutral', dot = false, className = '', children, ...props }: BadgeProps) {
  return <span className={`badge badge--${variant} ${className}`.trim()} {...props}>{dot && <span className="badge-dot" aria-hidden="true" />}{children}</span>
}
