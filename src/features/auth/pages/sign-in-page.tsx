import * as React from 'react';
import { useAuth } from '@/src/features/auth/hooks/useAuth';
import { LuCircleAlert } from 'react-icons/lu';
import { Navigate, useLocation } from 'react-router-dom';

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

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : '로그인에 실패했습니다. 사용자명과 비밀번호를 확인해주세요.';
}

export function SignInPage() {
  const { isAuthenticated, currentSite, signIn } = useAuth();
  const location = useLocation();
  const usernameRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);
  const [loading, setLoading] = React.useState(false);
  const [alert, setAlert] = React.useState<{ title: string; message: string } | null>(null);

  if (isAuthenticated) {
    return <Navigate to={currentSite ? '/cms/dashboard' : '/sign-in/sites'} replace state={{ from: location }} />;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const username = usernameRef.current?.value;
    const password = passwordRef.current?.value;
    if (!username || !password) return;

    setLoading(true);
    try {
      await signIn(username, password);
    } catch (error) {
      console.error(error);
      setAlert({
        title: '로그인 실패',
        message: getErrorMessage(error)
      });
    } finally {
      setLoading(false);
    }
  };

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
            <label htmlFor="username" className="text-sm leading-none font-medium">
              사용자명
            </label>
            <Input
              ref={usernameRef}
              id="username"
              type="text"
              placeholder="사용자명을 입력하세요"
              required
              disabled={loading}
              autoComplete="username"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm leading-none font-medium">
              비밀번호
            </label>
            <Input
              ref={passwordRef}
              id="password"
              type="password"
              placeholder="비밀번호를 입력하세요"
              required
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? '로그인 중...' : '로그인'}
          </Button>
        </div>
      </form>
    </section>
  );
}
