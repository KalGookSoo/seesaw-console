import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { CloseButton } from './CloseButton'

type AlertVariant = 'info' | 'success' | 'warning' | 'danger'

type AlertProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> & {
  variant?: AlertVariant
  title: string
  children?: ReactNode
  action?: ReactNode
  onDismiss?: () => void
}

const icons: Record<AlertVariant, ReactNode> = {
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  success: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
  warning: <><path d="M10.3 4.6a2 2 0 0 1 3.4 0l7.1 12.3a2 2 0 0 1-1.7 3H4.9a2 2 0 0 1-1.7-3z" /><path d="M12 9v4M12 16h.01" /></>,
  danger: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16h.01" /></>,
}

export function Alert({ variant = 'info', title, children, action, onDismiss, className = '', ...props }: AlertProps) {
  return <div className={`alert alert--${variant} ${className}`.trim()} {...props}>
    <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[variant]}</svg>
    <div className="alert-content"><strong className="alert-title">{title}</strong>{children && <div className="alert-description">{children}</div>}{action && <div className="alert-action">{action}</div>}</div>
    {onDismiss && <CloseButton className="alert-close" size="small" label={`${title} 알림 닫기`} onClick={onDismiss} />}
  </div>
}
