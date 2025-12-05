import Image from 'next/image';
import { getSavedSite } from '@/actions/site';
import { Link } from 'lib/transition';

import { Settings } from '@/types/settings';

export async function Logo() {
  const { currentSite } = await getSavedSite();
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
