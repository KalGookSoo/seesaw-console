"use client"

import { useEffect, type ReactNode } from "react"
import { store } from "@/store"
import { useAppDispatch } from "@/store/hooks"
import { getStoredAuthState, restoreAuth } from "@/store/slices/auth-slice"
import { Provider } from "react-redux"

interface ReduxProviderProps {
  children: ReactNode
}

function AuthInitializer() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const state = getStoredAuthState()
    if (state.accessToken) {
      dispatch(restoreAuth(state))
    }
  }, [dispatch])

  return null
}

export function ReduxProvider({ children }: ReduxProviderProps) {
  return (
    <Provider store={store}>
      <AuthInitializer />
      {children}
    </Provider>
  )
}
