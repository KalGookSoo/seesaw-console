'use client';

import { LuLogIn } from 'react-icons/lu';
import { Link } from 'react-router-dom';

import { buttonVariants } from '@/components/ui/button';

export function SignInButton() {
  return (
    <Link
      to="/sign-in"
      className={buttonVariants({ variant: 'outline', size: 'icon' })}
      aria-label="Sign in to your account"
      title="Sign In"
    >
      <LuLogIn className="h-[1.1rem] w-[1.1rem]" />
    </Link>
  );
}
