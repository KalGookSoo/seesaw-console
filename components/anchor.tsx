'use client';

import { ComponentProps } from 'react';
import { useLocation } from 'react-router-dom';

import { Link } from '@/lib/transition';
import { cn } from '@/lib/utils';

type AnchorProps = ComponentProps<typeof Link> & {
  absolute?: boolean;
  activeClassName?: string;
  disabled?: boolean;
};

export default function Anchor({ absolute, className = '', activeClassName = '', disabled, children, ...props }: AnchorProps) {
  const { pathname } = useLocation();
  const hrefStr = props.to.toString();
  let isMatch = absolute ? hrefStr.split('/')[1] == pathname.split('/')[1] : pathname === hrefStr;

  if (hrefStr.includes('http')) isMatch = false;

  if (disabled) return <div className={cn(className, 'cursor-not-allowed')}>{children}</div>;

  return (
    <Link className={cn(className, isMatch && activeClassName)} {...props}>
      {children}
    </Link>
  );
}
