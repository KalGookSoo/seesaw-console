import type { PayloadAction } from "@reduxjs/toolkit"
import { createSlice } from "@reduxjs/toolkit"

import type { Site } from "@/types/site"

interface SiteState {
  currentSite: Site | null
}

const STORAGE_KEYS = {
  CURRENT_SITE: "currentSite",
} as const

/**
 * localStorage에서 안전하게 값을 가져옵니다.
 * @param key - Storage 키
 * @returns 저장된 값 또는 null
 */
function getStorageItem(key: string): string | null {
  if (typeof window === "undefined") return null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/**
 * localStorage에 안전하게 값을 저장합니다.
 * @param key - Storage 키
 * @param value - 저장할 값
 */
function setStorageItem(key: string, value: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(key, value)
  } catch (error) {
    console.error(`Failed to set ${key} in localStorage:`, error)
  }
}

/**
 * localStorage에서 안전하게 값을 제거합니다.
 * @param key - Storage 키
 */
function removeStorageItem(key: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Failed to remove ${key} from localStorage:`, error)
  }
}

/**
 * localStorage에서 초기 상태를 로드합니다.
 * (클라이언트 사이드에서만 호출해야 함)
 */
export function getStoredSiteState(): SiteState {
  const currentSiteJson = getStorageItem(STORAGE_KEYS.CURRENT_SITE)
  let currentSite: Site | null = null

  if (currentSiteJson) {
    try {
      currentSite = JSON.parse(currentSiteJson)
    } catch {
      // JSON 파싱 실패 시 무시
    }
  }

  return {
    currentSite,
  }
}

const initialState: SiteState = {
  currentSite: null,
}

const siteSlice = createSlice({
  name: "site",
  initialState,
  reducers: {
    setSite(state, action: PayloadAction<Site>) {
      state.currentSite = action.payload
      setStorageItem(STORAGE_KEYS.CURRENT_SITE, JSON.stringify(action.payload))
    },
    clearSite(state) {
      state.currentSite = null
      removeStorageItem(STORAGE_KEYS.CURRENT_SITE)
    },
    restoreSite(state, action: PayloadAction<SiteState>) {
      state.currentSite = action.payload.currentSite
    },
  },
})

export const { setSite, clearSite, restoreSite } = siteSlice.actions

export const selectCurrentSite = (state: { site: SiteState }) => state.site.currentSite

export default siteSlice.reducer
export type { SiteState }
