import { TokenPayload } from '@/types/auth';





/**
 * JWT 토큰의 페이로드를 디코딩합니다.
 * @param token - JWT 토큰
 * @returns 디코딩된 페이로드 또는 null
 */
export function decodeJwtPayload(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    let json;

    json = atob(base64);

    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}
