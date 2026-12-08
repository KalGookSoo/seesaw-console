/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export type User = { username: string; email?: string | null; authorities: string[] }
type SessionStatus = 'loading' | 'signed-in' | 'signed-out' | 'error'
type Session = { user: User | null; status: SessionStatus; setUser: (user: User | null) => void; restore: () => Promise<void>; signOut: () => Promise<boolean> }
const SessionContext = createContext<Session | null>(null)
const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'

export function getSiteDistributionCodes(signal: AbortSignal) {
  return fetch(`${base}/api/codes?name=SITE_DISTRIBUTION&isNested=true`, { credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice' }, signal })
}

export async function createSiteRequest(body: FormData) {
  const create = () => request('/sites', { method: 'POST', body })
  const response = await create()
  if (response.status !== 401) return response
  const refresh = await request('/token/refresh', { method: 'POST' })
  return refresh.ok ? create() : refresh
}

export function request(path: string, init: RequestInit = {}) {
  return fetch(`${base}/api/backoffice${path}`, { ...init, credentials: 'include', headers: { 'X-Seesaw-Client': 'backoffice', ...init.headers }, signal: AbortSignal.timeout(15000) })
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null)
  const [status, setStatus] = useState<SessionStatus>('loading')
  const generation = useRef(0)
  const setUser = useCallback((next: User | null) => {
    generation.current += 1
    setUserState(next)
    setStatus(next ? 'signed-in' : 'signed-out')
  }, [])
  const restore = useCallback(async () => {
    const current = ++generation.current
    setStatus('loading')
    try {
      let result = await request('/me')
      if (result.status === 401) {
        const refresh = await request('/token/refresh', { method: 'POST' })
        if (refresh.ok) result = await request('/me')
        else if (refresh.status !== 401) throw new Error('인증 상태 확인 실패')
      }
      if (current !== generation.current) return
      if (result.ok) {
        const next = await result.json() as User
        if (current !== generation.current) return
        setUserState(next); setStatus('signed-in')
      } else if (result.status === 401) { setUserState(null); setStatus('signed-out') }
      else setStatus('error')
    } catch { if (current === generation.current) setStatus('error') }
  }, [])
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void restore(); return () => { generation.current += 1 } }, [restore])
  const signOut = useCallback(async () => {
    try {
      const result = await request('/sign-out', { method: 'POST' })
      if (!result.ok && result.status !== 401) return false
      setUser(null)
      return true
    } catch { return false }
  }, [setUser])
  return <SessionContext.Provider value={{ user, status, setUser, restore, signOut }}>{children}</SessionContext.Provider>
}

export function useSession() {
  const context = useContext(SessionContext)
  if (!context) throw new Error('SessionProvider가 필요합니다.')
  return context
}
