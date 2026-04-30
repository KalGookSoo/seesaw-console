import { useAuth } from '@/src/features/auth/hooks/useAuth';
import { SignInPage } from '@/src/features/auth/pages/sign-in-page';
import { AuthProvider } from '@/src/features/auth/store/auth-context';
import { ArticleInfoPage } from '@/src/features/content/pages/article-info-page';
import { CategoryInfoPage } from '@/src/features/content/pages/category-info-page';
import { SimplePage } from '@/src/features/content/pages/simple-page';
import { DashboardPage } from '@/src/features/dashboard/pages/dashboard-page';
import { NewSitePage } from '@/src/features/site/pages/new-site-page';
import { SiteInfoPage } from '@/src/features/site/pages/site-info-page';
import { SiteSelectPage } from '@/src/features/site/pages/site-select-page';
import { CmsLayout, RootLayout } from '@/src/shared/components/app-layout';
import { createBrowserRouter, Link, Navigate, Outlet } from 'react-router-dom';

import { buttonVariants } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

function AppProviders() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

function AuthRoute() {
  const { initializing, isAuthenticated } = useAuth();
  if (initializing) return <RouteLoading />;
  return isAuthenticated ? <Outlet /> : <Navigate to="/sign-in" replace />;
}

function SiteRoute() {
  const { initializing, isAuthenticated, currentSite } = useAuth();
  if (initializing) return <RouteLoading />;
  if (!isAuthenticated) return <Navigate to="/sign-in" replace />;
  return currentSite ? <Outlet /> : <Navigate to="/sign-in/sites" replace />;
}

function RouteLoading() {
  return (
    <div className="flex min-h-[86.5vh] items-center justify-center">
      <Spinner size={44} />
    </div>
  );
}

function HomePage() {
  const { isAuthenticated } = useAuth();
  const href = isAuthenticated ? '/cms/dashboard' : '/sign-in';

  return (
    <section className="flex min-h-[86.5vh] flex-col items-center justify-center px-2 py-8 text-center">
      <h1 className="mb-4 text-4xl font-bold sm:text-7xl">Seesaw Console</h1>
      <p className="text-foreground mb-8 max-w-[600px] sm:text-base">
        Manage your content and site settings efficiently with Seesaw Console.
      </p>

      <div className="flex items-center gap-5">
        <Link to={href} className={buttonVariants({ className: 'px-6', size: 'lg' })}>
          Get Started
        </Link>
      </div>
    </section>
  );
}

function NotFoundPage() {
  return (
    <section className="flex min-h-[86.5vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-muted-foreground">페이지를 찾을 수 없습니다.</p>
      <Link to="/" className={buttonVariants()}>
        홈으로 이동
      </Link>
    </section>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppProviders />,
    children: [
      {
        element: <RootLayout />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/sign-in', element: <SignInPage /> },
          {
            element: <AuthRoute />,
            children: [
              { path: '/sign-in/sites', element: <SiteSelectPage /> },
              { path: '/sign-in/sites/new', element: <NewSitePage /> }
            ]
          },
          {
            element: <SiteRoute />,
            children: [
              {
                path: '/cms',
                element: <CmsLayout />,
                children: [
                  { index: true, element: <Navigate to="/cms/dashboard" replace /> },
                  { path: 'dashboard', element: <DashboardPage /> },
                  { path: 'site-management', element: <SimplePage title="사이트 관리" /> },
                  { path: 'site-management/info', element: <SiteInfoPage /> },
                  { path: 'content-management', element: <Navigate to="/cms/content-management/article/info" replace /> },
                  { path: 'content-management/article', element: <Navigate to="/cms/content-management/article/info" replace /> },
                  { path: 'content-management/article/info', element: <ArticleInfoPage /> },
                  { path: 'content-management/category', element: <Navigate to="/cms/content-management/category/info" replace /> },
                  { path: 'content-management/category/info', element: <CategoryInfoPage /> },
                  { path: 'system-configuration', element: <SimplePage title="시스템 설정" /> },
                  { path: 'system-configuration/menu', element: <SimplePage title="메뉴 관리" /> }
                ]
              }
            ]
          },
          { path: '*', element: <NotFoundPage /> }
        ]
      }
    ]
  }
]);
