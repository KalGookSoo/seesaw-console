'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { clearSite, selectCurrentSite } from '@/store/slices/site-slice';

/**
 * 인증이 필요한 라우트를 보호하는 컴포넌트
 * 인증되지 않은 사용자는 /sign-in으로 리다이렉트됩니다.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const site = useAppSelector(selectCurrentSite);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isAuthenticated) {
      if (!site) {
        router.push('/sign-in/sites');
        return;
      }
      router.push('/cms/dashboard');
      return;
    }
    dispatch(clearSite());
    router.push('/sign-in');
    return () => {};
  }, [dispatch, isAuthenticated, router, site]);

  return children;
}
