import { apiClient, decodeJwt, type JwtPayload, type TokenResponse } from '@/services/api-client';
import { siteStorage, tokenStorage } from '@/services/storage';

export const authService = {
  async login(username: string, password: string): Promise<TokenResponse> {
    const token = await apiClient.postPublic<TokenResponse>('/sign-in', { username, password });
    await tokenStorage.saveTokens(token.accessToken, token.refreshToken, token.expiresIn);
    return token;
  },

  async refresh(): Promise<TokenResponse | null> {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (!refreshToken) return null;

    const token = await apiClient.postPublic<TokenResponse>('/token/refresh', { refreshToken });
    await tokenStorage.saveTokens(token.accessToken, token.refreshToken, token.expiresIn);
    return token;
  },

  async logout(): Promise<void> {
    try {
      const accessToken = await tokenStorage.getAccessToken();
      const refreshToken = await tokenStorage.getRefreshToken();
      if (accessToken && refreshToken) {
        await apiClient.post('/sign-out', { accessToken, refreshToken }, { skipSpinner: true });
      }
    } catch (error) {
      console.error('서버 로그아웃 실패:', error);
    } finally {
      await tokenStorage.clearTokens();
      siteStorage.clearCurrentSite();
    }
  },

  async getAccessToken(): Promise<string | null> {
    return tokenStorage.getAccessToken();
  },

  async getPayload(): Promise<JwtPayload | null> {
    const token = await tokenStorage.getAccessToken();
    return token ? decodeJwt(token) : null;
  }
};
