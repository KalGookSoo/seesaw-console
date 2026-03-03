/**
 * API Base URL을 환경변수에서 가져옵니다.
 * @returns API Base URL
 */
export function getApiBaseUrl(): string {
  // 클라이언트 사이드에서는 프록시(/api)를 사용하도록 상대 경로 반환 가능
  // 하지만 서버 사이드(Action 등)에서는 전체 URL이 필요할 수 있으므로
  // 환경변수가 있으면 그것을 우선 사용하고, 없으면 기본값으로 '/api'를 설정합니다.
  return process.env.NEXT_PUBLIC_API_BASE_URL || '/api';
}

/**
 * API 엔드포인트 URL을 생성합니다.
 * @param path - API 경로 (예: "/sign-in")
 * @returns 전체 API URL
 */
export function getApiUrl(path: string): string {
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  // baseUrl이 /api로 끝나고 normalizedPath가 /api로 시작하는 경우 중복 제거
  if (baseUrl.endsWith('/api') && normalizedPath.startsWith('/api')) {
    return `${baseUrl.slice(0, -4)}${normalizedPath}`;
  }

  return `${baseUrl}${normalizedPath}`;
}
