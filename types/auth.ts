interface SignInRequest {
    username: string
    password: string
}

interface SignInResponse {
    accessToken: string
    refreshToken: string
    expiresIn: number
}

interface AuthState {
    accessToken: string | null
    refreshToken: string | null
    isAuthenticated: boolean
}

export type { SignInRequest, SignInResponse, AuthState }
