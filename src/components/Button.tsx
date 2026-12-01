import type { ComponentPropsWithoutRef } from 'react'

type ButtonStyle = {
  variant?: 'primary' | 'secondary' | 'danger' | 'link'
  size?: 'small' | 'medium' | 'large'
  iconOnly?: boolean
}

type ButtonProps = ComponentPropsWithoutRef<'button'> & ButtonStyle
type ButtonLinkProps = ComponentPropsWithoutRef<'a'> & ButtonStyle

function buttonClasses({ variant = 'primary', size = 'medium', iconOnly = false }: ButtonStyle, className = '') {
  return ['button', `button--${variant}`, `button--${size}`, iconOnly && 'button--icon-only', className].filter(Boolean).join(' ')
}

export function Button({ variant, size, iconOnly, type = 'button', className, ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, iconOnly }, className)} {...props} />
}

export function ButtonLink({ variant, size, iconOnly, className, ...props }: ButtonLinkProps) {
  return <a className={buttonClasses({ variant, size, iconOnly }, className)} {...props} />
}
