import type { ComponentPropsWithoutRef } from 'react'

type BadgeProps = ComponentPropsWithoutRef<'span'> & {
  variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger'
  dot?: boolean
  positioned?: boolean
}

export function Badge({ variant = 'neutral', dot = false, positioned = false, className = '', children, ...props }: BadgeProps) {
  return <span className={`badge badge--${variant} ${positioned ? 'badge--positioned' : ''} ${className}`.trim()} {...props}>{dot && <span className="badge-dot" aria-hidden="true" />}{children}</span>
}
