import { createContext, useContext } from 'react'

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger'
export type ToastOptions = { title: string; description?: string; variant?: ToastVariant; duration?: number }
export type ToastContextValue = { showToast: (options: ToastOptions) => void }

export const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast는 ToastProvider 안에서 사용해야 합니다.')
  return context
}
