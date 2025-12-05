'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { clearSite, selectCurrentSite } from '@/store/slices/site-slice';

/**
 * 인증이 필요한 라우트를 보호하는 컴포넌트
 * 인증되지 않은 사용자는 /sign-in으로 리다이렉트됩니다.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const site = useAppSelector(selectCurrentSite);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (pathname.startsWith('/sign-in')) {
      return;
    }

    if (isAuthenticated) {
      if (!site) {
        router.replace('/sign-in/sites');
        return;
      }
      // 인증되어 있고 사이트가 있으면 children을 렌더링 (리다이렉트하지 않음)
    } else {
      if (site) {
        // 인증되어 있지 않지만 사이트 정보가 있으면 사이트 정보를 초기화
        dispatch(clearSite());
        return; // site 상태가 갱신되면 다음 effect 사이클에서 '/sign-in'으로 리다이렉트됨
      }
      // 인증되어 있지 않고 사이트도 없으면 로그인 페이지로 리다이렉트
      router.replace('/sign-in');
    }
  }, [isAuthenticated, site, pathname, router, dispatch]);

  // 플래시 방지
  if (!isAuthenticated && !pathname.startsWith('/sign-in')) return null;

  return <>{children}</>;
}
