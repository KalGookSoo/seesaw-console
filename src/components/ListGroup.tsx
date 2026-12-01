import type { ComponentPropsWithoutRef } from 'react'

type ListGroupProps = ComponentPropsWithoutRef<'ul'> & { variant?: 'bordered' | 'separated' | 'flush' }

export function ListGroup({ variant = 'bordered', className = '', ...props }: ListGroupProps) {
  return <ul className={`list-group list-group--${variant} ${className}`.trim()} {...props} />
}

export function ListGroupItem({ className = '', ...props }: ComponentPropsWithoutRef<'li'>) {
  return <li className={`list-group-item ${className}`.trim()} {...props} />
}
