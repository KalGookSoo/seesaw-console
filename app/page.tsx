'use client';

import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated } from '@/store/slices/auth-slice';
import { Link } from 'lib/transition';

import { buttonVariants } from '@/components/ui/button';

export default function Home() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const href = isAuthenticated ? '/cms/dashboard' : '/sign-in';
  return (
    <section className="flex min-h-[86.5vh] flex-col items-center justify-center px-2 py-8 text-center">
      <h1 className="mb-4 text-4xl font-bold sm:text-7xl">Documents</h1>
      <p className="text-foreground mb-8 max-w-[600px] sm:text-base">
        A simple open-source product documentation platform. That&apos;s simple to use and easy to customize.
      </p>

      <div className="flex items-center gap-5">
        <Link href={href} className={buttonVariants({ className: 'px-6', size: 'lg' })}>
          Get Started
        </Link>
      </div>
    </section>
  );
}
