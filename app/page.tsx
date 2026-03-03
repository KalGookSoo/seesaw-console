import Link from 'next/link';
import { getAuthSession } from '@/actions/auth';

import { buttonVariants } from '@/components/ui/button';

export default async function Home() {
  const { isAuthenticated } = await getAuthSession();
  const href = isAuthenticated ? '/cms/dashboard' : '/sign-in';
  return (
    <section className="flex min-h-[86.5vh] flex-col items-center justify-center px-2 py-8 text-center">
      <h1 className="mb-4 text-4xl font-bold sm:text-7xl">Seesaw Console</h1>
      <p className="text-foreground mb-8 max-w-[600px] sm:text-base">
        Manage your content and site settings efficiently with Seesaw Console.
      </p>

      <div className="flex items-center gap-5">
        <Link href={href} className={buttonVariants({ className: 'px-6', size: 'lg' })}>
          Get Started
        </Link>
      </div>
    </section>
  );
}
