import type { ComponentPropsWithoutRef } from 'react'

type CardProps = ComponentPropsWithoutRef<'article'> & { variant?: 'default' | 'outlined' | 'muted' }

export function Card({ variant = 'default', className = '', ...props }: CardProps) {
  return <article className={`card card--${variant} ${className}`.trim()} {...props} />
}

export function CardHeader({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={`card-header ${className}`.trim()} {...props} />
}

export function CardBody({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={`card-body ${className}`.trim()} {...props} />
}

export function CardFooter({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={`card-footer ${className}`.trim()} {...props} />
}
