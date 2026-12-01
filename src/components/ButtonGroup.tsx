import type { ComponentPropsWithoutRef } from 'react'

type ButtonGroupProps = ComponentPropsWithoutRef<'div'> & {
  label: string
  orientation?: 'horizontal' | 'vertical'
}

export function ButtonGroup({ label, orientation = 'horizontal', className = '', ...props }: ButtonGroupProps) {
  return <div role="group" aria-label={label} className={`button-group button-group--${orientation} ${className}`} {...props} />
}
