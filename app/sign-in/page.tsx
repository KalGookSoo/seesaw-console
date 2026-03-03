'use client';

import React, { useRef, useState } from 'react';
import { login } from '@/actions/auth';
import { LuCircleAlert } from 'react-icons/lu';

import { SignInResponse } from '@/types/auth';
import { api } from '@/lib/api-client';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SignInPage() {
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const username = usernameRef.current?.value;
    const password = passwordRef.current?.value;

    if (!username || !password) return;

    setLoading(true);
    try {
      const data = await api<SignInResponse>('/sign-in', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      await login(data);
    } catch (err) {
      if (err.message === 'NEXT_REDIRECT') {
        throw err;
      }
      console.error(err);
      setAlert({
        title: '로그인 실패',
        message: err.message || '로그인에 실패했습니다. 사용자명과 비밀번호를 확인해주세요.'
      });
    } finally {
      setLoading(false);
    }
  };

  const isLoading = loading;
  return (
    <section className="flex min-h-[86.5vh] flex-col items-center justify-center px-2 py-8">
      <AlertDialog open={!!alert} onOpenChange={(open) => !open && setAlert(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <LuCircleAlert className="text-destructive h-5 w-5" />
              {alert?.title}
            </AlertDialogTitle>
            <AlertDialogDescription>{alert?.message}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setAlert(null)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
