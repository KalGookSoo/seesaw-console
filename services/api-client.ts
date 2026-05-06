import { spinnerService } from '@/services/spinner';
import { tokenStorage } from '@/services/storage';

import { getApiUrl } from '@/lib/api';

export interface JwtPayload {
  sub?: string;
  username?: string;
  authorities?: string[];
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken?: string | null;
  expiresIn?: number | null;
}

type ApiErrorBody = {
  message?: string;
  detail?: string;
  error?: string;
  errors?: Array<{ message?: string; code?: string }>;
  [key: string]: unknown;
};

type RequestOptions = RequestInit & {
  skipAuth?: boolean;
  skipSpinner?: boolean;
  retryCount?: number;
};

const REQUEST_TIMEOUT = 10_000;
const MAX_REFRESH_RETRIES = 3;

let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];
let unauthorizedHandler: (() => void) | null = null;

export const BASE_URL = getApiBaseUrl();

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: ApiErrorBody | string
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get serverMessage(): string | undefined {
    if (this.body && typeof this.body === 'object') {
      return this.body.message || this.body.detail || this.body.error;
    }
    return undefined;
  }
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

function notifyRefreshSubscribers(token: string | null) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

function waitForTokenRefresh(): Promise<string | null> {
  return new Promise((resolve) => {
    refreshSubscribers.push(resolve);
  });
}

async function parseBody(response: Response): Promise<ApiErrorBody | string | undefined> {
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return undefined;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as ApiErrorBody;
  }

  return response.text();
}

async function performTokenRefresh(signal?: AbortSignal): Promise<string | null> {
  const refreshToken = await tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  const url = getApiUrl('/token/refresh');
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    signal
  });

  if (!response.ok) {
    await tokenStorage.clearTokens();
    return null;
  }

  const data = (await response.json()) as TokenResponse;
  await tokenStorage.saveTokens(data.accessToken, data.refreshToken, data.expiresIn);
  return data.accessToken;
}

async function refreshTokenWithQueue(signal?: AbortSignal): Promise<string | null> {
  if (isRefreshing) {
    return waitForTokenRefresh();
  }

  isRefreshing = true;
  try {
    const newToken = await performTokenRefresh(signal);
    notifyRefreshSubscribers(newToken);
    return newToken;
  } catch {
    notifyRefreshSubscribers(null);
    return null;
  } finally {
    isRefreshing = false;
  }
}

async function prepareHeaders(options: RequestOptions, signal?: AbortSignal): Promise<Headers> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (!options.skipAuth) {
    let accessToken = await tokenStorage.getAccessToken();
    if (accessToken && (await tokenStorage.isTokenExpired())) {
      accessToken = await refreshTokenWithQueue(signal);
    }

    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }
  }

  return headers;
}

async function handleUnauthorized<T>(path: string, options: RequestOptions, body: ApiErrorBody | string | undefined, signal?: AbortSignal) {
  const retryCount = options.retryCount ?? 0;
  if (retryCount >= MAX_REFRESH_RETRIES || options.skipAuth) {
    await tokenStorage.clearTokens();
    unauthorizedHandler?.();
    throw new ApiError(401, '세션이 만료되었습니다. 다시 로그인해주세요.', body);
  }

  const newToken = await refreshTokenWithQueue(signal);
  if (!newToken) {
    await tokenStorage.clearTokens();
    unauthorizedHandler?.();
    throw new ApiError(401, '세션이 만료되었습니다. 다시 로그인해주세요.', body);
  }

  return request<T>(path, { ...options, retryCount: retryCount + 1 });
}

export async function request<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  const { skipSpinner = false, ...fetchOptions } = options;

  if (!skipSpinner) spinnerService.show();

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const headers = await prepareHeaders(fetchOptions, controller.signal);
    const url = getApiUrl(path);
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
      signal: controller.signal
    });


    const body = await parseBody(response);

    if (!response.ok) {
      if (response.status === 401) {
        return handleUnauthorized<T>(path, options, body, controller.signal);
      }

      throw new ApiError(response.status, `API 오류: ${response.status}`, body);
    }

    return body as T;
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('요청 시간이 초과되었습니다. 네트워크 상태를 확인해주세요.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
    if (!skipSpinner) spinnerService.hide();
  }
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonPayload = decodeURIComponent(
      Array.from(atob(padded))
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('')
    );

    return JSON.parse(jsonPayload) as JwtPayload;
  } catch {
    return null;
  }
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'GET' }),

  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined
    }),

  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined
    }),

  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined
    }),

  delete: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'DELETE' }),

  postPublic: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      skipAuth: true
    })
};
