import type { PayloadAction } from '@reduxjs/toolkit';
import { createSelector, createSlice } from '@reduxjs/toolkit';

import type { SignInResponse } from '@/types/auth';

interface TokenPayload {
  sub: string;
  username: string;
  authorities: string[];
  iat?: number;
  exp?: number;
  [key: string]: unknown;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
}

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  EXPIRES_IN: 'expiresIn'
} as const;

/**
 * sessionStorage에서 안전하게 값을 가져옵니다.
 * @param key - Storage 키
 * @returns 저장된 값 또는 null
 */
function getStorageItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * sessionStorage에 안전하게 값을 저장합니다.
 * @param key - Storage 키
 * @param value - 저장할 값
 */
function setStorageItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(key, value);
  } catch (error) {
    console.error(`Failed to set ${key} in sessionStorage:`, error);
  }
}

/**
 * sessionStorage에서 안전하게 값을 제거합니다.
 * @param key - Storage 키
 */
function removeStorageItem(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove ${key} from sessionStorage:`, error);
  }
}

/**
 * 초기 상태를 sessionStorage에서 로드합니다.
 */
/**
 * sessionStorage에서 초기 상태를 로드합니다.
 * (클라이언트 사이드에서만 호출해야 함)
 */
export function getStoredAuthState(): AuthState {
  const accessToken = getStorageItem(STORAGE_KEYS.ACCESS_TOKEN);
  const refreshToken = getStorageItem(STORAGE_KEYS.REFRESH_TOKEN);
  const expiresInStr = getStorageItem(STORAGE_KEYS.EXPIRES_IN);

  const expiresIn = expiresInStr && !Number.isNaN(Number(expiresInStr)) ? parseInt(expiresInStr, 10) : null;

  return {
    accessToken,
    refreshToken,
    expiresIn
  };
}

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  expiresIn: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signIn(state, action: PayloadAction<SignInResponse>) {
      const { accessToken, refreshToken, expiresIn } = action.payload;

      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.expiresIn = expiresIn;

      setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      setStorageItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      setStorageItem(STORAGE_KEYS.EXPIRES_IN, String(expiresIn));
    },

    signOut(state) {
      state.accessToken = null;
      state.refreshToken = null;
      state.expiresIn = null;

      removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN);
      removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN);
      removeStorageItem(STORAGE_KEYS.EXPIRES_IN);
    },

    restoreAuth(state, action: PayloadAction<AuthState>) {
      const { accessToken, refreshToken, expiresIn } = action.payload;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.expiresIn = expiresIn;
    },

    refreshAccessToken(state, action: PayloadAction<SignInResponse>) {
      const { accessToken, expiresIn } = action.payload;

      state.accessToken = accessToken;
      state.expiresIn = expiresIn;

      setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      setStorageItem(STORAGE_KEYS.EXPIRES_IN, String(expiresIn));
    }
  }
});

export const { signIn, signOut, refreshAccessToken, restoreAuth } = authSlice.actions;

/**
 * JWT 토큰의 페이로드를 디코딩합니다.
 * @param token - JWT 토큰
 * @returns 디코딩된 페이로드 또는 null
 */
function decodeJwtPayload(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}

/**
 * 현재 시간(초 단위)을 반환합니다.
 */
function getCurrentTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * 토큰이 만료되었는지 확인합니다.
 * @param exp - 만료 시각 (초 단위 UNIX 시간)
 * @returns 만료 여부
 */
function isTokenExpired(exp: number | undefined): boolean {
  if (typeof exp !== 'number') return false;
  return exp <= getCurrentTimestamp();
}

/**
 * 토큰이 아직 유효하지 않은지 확인합니다.
 * @param iat - 발급 시각 (초 단위 UNIX 시간)
 * @returns 유효하지 않은 여부
 */
function isTokenNotYetValid(iat: number | undefined): boolean {
  if (typeof iat !== 'number') return false;
  return iat > getCurrentTimestamp();
}

// Selectors
export const selectAccessToken = (state: { auth: AuthState }) => state.auth.accessToken;

export const selectRefreshToken = (state: { auth: AuthState }) => state.auth.refreshToken;

export const selectExpiresIn = (state: { auth: AuthState }) => state.auth.expiresIn;

/**
 * 토큰 페이로드를 메모이제이션하여 반환합니다.
 */
export const selectTokenPayload = createSelector([selectAccessToken], (accessToken): TokenPayload | null => {
  if (!accessToken) return null;
  return decodeJwtPayload(accessToken);
});

/**
 * 사용자 인증 여부를 확인합니다.
 */
export const selectIsAuthenticated = createSelector([selectTokenPayload], (payload): boolean => {
  if (!payload) return false;

  if (isTokenExpired(payload.exp)) return false;
  if (isTokenNotYetValid(payload.iat)) return false;

  return true;
});

/**
 * 사용자 정보를 반환합니다.
 */
export const selectUserInfo = createSelector(
  [selectTokenPayload],
  (
    payload
  ): {
    sub: string;
    username: string;
    authorities: string[];
  } | null => {
    if (!payload) return null;

    return {
      sub: payload.sub,
      username: payload.username,
      authorities: payload.authorities
    };
  }
);

export default authSlice.reducer;
export type { AuthState, TokenPayload };
