import type { ComponentPropsWithoutRef } from 'react'
import { Button } from './Button'

type CloseButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'aria-label'> & {
  label?: string
  size?: 'small' | 'medium' | 'large'
}

export function CloseButton({ label = '닫기', size = 'medium', className = '', ...props }: CloseButtonProps) {
  return <Button variant="secondary" size={size} iconOnly className={`close-button ${className}`.trim()} aria-label={label} {...props}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
  </Button>
}
