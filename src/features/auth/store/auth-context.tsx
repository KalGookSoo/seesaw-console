import * as React from 'react';
import { setUnauthorizedHandler } from '@/services/api-client';
import { siteStorage, tokenStorage } from '@/services/storage';
import { authService } from '@/src/features/auth/services/auth-service';
import { siteService } from '@/src/features/site/services/site-service';
import { useNavigate } from 'react-router-dom';

import type { TokenPayload } from '@/types/auth';
import type { SiteModel } from '@/types/models';

interface AuthContextValue {
  initializing: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  userInfo: TokenPayload | null;
  currentSite: SiteModel | null;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  selectSite: (site: SiteModel) => void;
  clearSite: () => void;
  reloadSession: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);
const REFRESH_INTERVAL_MS = 60_000;
const REFRESH_FAILURE_LIMIT = 3;

function toTokenPayload(payload: unknown): TokenPayload | null {
  if (!payload || typeof payload !== 'object') return null;
  const value = payload as TokenPayload;
  return {
    ...value,
    sub: String(value.sub ?? ''),
    username: String(value.username ?? value.sub ?? ''),
    authorities: Array.isArray(value.authorities) ? value.authorities : []
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [initializing, setInitializing] = React.useState(true);
  const [accessToken, setAccessToken] = React.useState<string | null>(null);
  const [userInfo, setUserInfo] = React.useState<TokenPayload | null>(null);
  const [currentSite, setCurrentSite] = React.useState<SiteModel | null>(() => siteStorage.getCurrentSite());
  const refreshFailures = React.useRef(0);

  const reloadSession = React.useCallback(async () => {
    const token = await tokenStorage.getAccessToken();
    const payload = await authService.getPayload();
    setAccessToken(token);
    setUserInfo(toTokenPayload(payload));
    setCurrentSite(siteStorage.getCurrentSite());
  }, []);

  const signOut = React.useCallback(async () => {
    await authService.logout();
    setAccessToken(null);
    setUserInfo(null);
    setCurrentSite(null);
    navigate('/sign-in', { replace: true });
  }, [navigate]);

  React.useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  React.useEffect(() => {
    void reloadSession().finally(() => setInitializing(false));
  }, [reloadSession]);

  React.useEffect(() => {
    if (!accessToken) return undefined;

    const intervalId = window.setInterval(async () => {
      if (!(await tokenStorage.isTokenExpired(120_000))) return;

      try {
        const token = await authService.refresh();
        refreshFailures.current = 0;
        setAccessToken(token?.accessToken ?? null);
        setUserInfo(toTokenPayload(token?.accessToken ? await authService.getPayload() : null));
      } catch (error) {
        console.error('토큰 갱신 실패:', error);
        refreshFailures.current += 1;
        if (refreshFailures.current >= REFRESH_FAILURE_LIMIT) {
          await signOut();
        }
      }
    }, REFRESH_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [accessToken, signOut]);

  const signIn = React.useCallback(
    async (username: string, password: string) => {
      await authService.login(username, password);
      await reloadSession();
      navigate('/sign-in/sites', { replace: true });
    },
    [navigate, reloadSession]
  );

  const selectSite = React.useCallback(
    (site: SiteModel) => {
      siteService.saveSite(site);
      setCurrentSite(site);
      navigate('/cms/dashboard', { replace: true });
    },
    [navigate]
  );

  const clearSite = React.useCallback(() => {
    siteService.clearSite();
    setCurrentSite(null);
    navigate('/sign-in/sites', { replace: true });
  }, [navigate]);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      initializing,
      isAuthenticated: !!accessToken,
      accessToken,
      userInfo,
      currentSite,
      signIn,
      signOut,
      selectSite,
      clearSite,
      reloadSession
    }),
    [accessToken, clearSite, currentSite, initializing, reloadSession, selectSite, signIn, signOut, userInfo]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
