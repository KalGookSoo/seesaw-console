import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ToastContext } from './ToastContext'
import type { ToastOptions, ToastVariant } from './ToastContext'

type ToastEntry = ToastOptions & { id: number; variant: ToastVariant; duration: number }

const icons: Record<ToastVariant, ReactNode> = {
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  success: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
  warning: <><path d="M10.3 4.6a2 2 0 0 1 3.4 0l7.1 12.3a2 2 0 0 1-1.7 3H4.9a2 2 0 0 1-1.7-3z" /><path d="M12 9v4M12 16h.01" /></>,
  danger: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16h.01" /></>,
}

function ToastItem({ toast, onDismiss }: { toast: ToastEntry; onDismiss: (id: number) => void }) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const { id, title, description, variant, duration } = toast
  useEffect(() => {
    if (duration <= 0 || hovered || focused) return
    const timer = window.setTimeout(() => onDismiss(id), duration)
    return () => window.clearTimeout(timer)
  }, [id, duration, hovered, focused, onDismiss])

  return <div className={`toast toast--${variant}`} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
    <svg className="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[variant]}</svg>
    <div className="toast-content" role={variant === 'danger' ? 'alert' : 'status'}><strong>{title}</strong>{description && <p>{description}</p>}</div>
    <button type="button" className="toast-close" aria-label={`${title} 알림 닫기`} onClick={() => onDismiss(id)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
  </div>
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([])
  const nextId = useRef(0)
  const dismiss = useCallback((id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)), [])
  const showToast = (options: ToastOptions) => {
    const variant = options.variant ?? 'info'
    const duration = options.duration ?? (variant === 'warning' || variant === 'danger' ? 0 : 6000)
    const id = ++nextId.current
    setToasts((current) => [...current, { ...options, variant, duration, id }])
  }
  return <ToastContext.Provider value={{ showToast }}>{children}{createPortal(<div className="toast-viewport" aria-label="알림 목록">{toasts.map((toast) => <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />)}</div>, document.body)}</ToastContext.Provider>
}
