interface SignInRequest {
  username: string;
  password: string;
}

interface SignInResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
  isAuthenticated: boolean;
}

interface TokenPayload {
  sub: string;
  username: string;
  authorities: string[];
  iat?: number;
  exp?: number;
  [key: string]: unknown;
}

export type { SignInRequest, SignInResponse, AuthState, TokenPayload };
