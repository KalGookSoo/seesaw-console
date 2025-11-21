/**
 * API Base URL을 환경변수에서 가져옵니다.
 * @returns API Base URL
 */
export function getApiBaseUrl(): string {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL

    if (!baseUrl) {
        throw new Error("NEXT_PUBLIC_API_BASE_URL is not defined")
    }

    return baseUrl
}

/**
 * API 엔드포인트 URL을 생성합니다.
 * @param path - API 경로 (예: "/sign-in")
 * @returns 전체 API URL
 */
export function getApiUrl(path: string): string {
    const baseUrl = getApiBaseUrl()
    const normalizedPath = path.startsWith("/") ? path : `/${path}`
    return `${baseUrl}${normalizedPath}`
}
