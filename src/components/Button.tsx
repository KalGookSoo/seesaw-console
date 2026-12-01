import type { ComponentPropsWithoutRef } from 'react'

type ButtonStyle = {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'outline-danger' | 'link'
  size?: 'small' | 'medium' | 'large'
  iconOnly?: boolean
  block?: boolean
}

type ButtonProps = ComponentPropsWithoutRef<'button'> & ButtonStyle
type ButtonLinkProps = ComponentPropsWithoutRef<'a'> & ButtonStyle

function buttonClasses({ variant = 'primary', size = 'medium', iconOnly = false, block = false }: ButtonStyle, className = '') {
  return ['button', `button--${variant}`, `button--${size}`, iconOnly && 'button--icon-only', block && 'button--block', className].filter(Boolean).join(' ')
}

export function Button({ variant, size, iconOnly, block, type = 'button', className, ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, iconOnly, block }, className)} {...props} />
}

export function ButtonLink({ variant, size, iconOnly, block, className, ...props }: ButtonLinkProps) {
  return <a className={buttonClasses({ variant, size, iconOnly, block }, className)} {...props} />
}
