'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated, signIn } from '@/store/slices/auth-slice';

import { getApiUrl } from '@/lib/api';
import { FetchStatus, useFetch } from '@/lib/use-fetch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SignInPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const { status, executeFetch } = useFetch();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const username = usernameRef.current?.value;
    const password = passwordRef.current?.value;

    if (!username || !password) return;

    executeFetch(getApiUrl('/sign-in'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    }).then(async (res: Response) => {
      if (res.ok) {
        const data = await res.json();
        dispatch(signIn(data));
        // 로그인 성공 후에도 대시보드로 이동
        router.push('/cms/dashboard');
      }
    });
  };

  const isLoading = status === FetchStatus.PENDING;
  return (
    <section className="flex min-h-[86.5vh] flex-col items-center justify-center px-2 py-8">
      <form onSubmit={handleSubmit} className="bg-card dark:border-input mx-auto w-full max-w-md space-y-6 rounded-lg border p-8 shadow-lg">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">로그인</h1>
          <p className="text-muted-foreground text-sm">계정 정보를 입력하여 로그인하세요</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="username"
              className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              사용자명
            </label>
            <Input
              ref={usernameRef}
              id="username"
              type="text"
              placeholder="사용자명을 입력하세요"
              required
              disabled={isLoading}
              autoComplete="username"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              비밀번호
            </label>
            <Input
              ref={passwordRef}
              id="password"
              type="password"
              placeholder="비밀번호를 입력하세요"
              required
              disabled={isLoading}
              autoComplete="current-password"
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? '로그인 중...' : '로그인'}
          </Button>
        </div>
      </form>
    </section>
  );
}
