'use client';

import Image from 'next/image';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentSite } from '@/store/slices/site-slice';
import { Link } from 'lib/transition';

import { Settings } from '@/types/settings';

export function Logo() {
  const currentSite = useAppSelector(selectCurrentSite);
  const displayName = currentSite?.name || Settings.title;

  return (
    <Link href="/" title={`${displayName} main logo`} aria-label={`${displayName} main logo`} className="flex items-center gap-2.5">
      <Image
        src={Settings.siteicon}
        alt={`${displayName} main logo`}
        title={`${displayName} main logo`}
        aria-label={`${displayName} main logo`}
        width={34}
        height={34}
        loading="lazy"
        decoding="async"
      />
      <span className="text-md font-semibold">{displayName}</span>
    </Link>
  );
}
