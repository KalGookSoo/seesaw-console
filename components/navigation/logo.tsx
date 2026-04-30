import { useAuth } from '@/src/features/auth/hooks/useAuth';

import { Settings } from '@/types/settings';
import { Link } from '@/lib/transition';

export function Logo() {
  const { currentSite } = useAuth();
  const displayName = currentSite?.name || Settings.title;

  return (
    <Link to="/" title={`${displayName} main logo`} aria-label={`${displayName} main logo`} className="flex items-center gap-2.5">
      <img
        src={Settings.siteicon}
        alt={`${displayName} main logo`}
        title={`${displayName} main logo`}
        aria-label={`${displayName} main logo`}
        width={34}
        height={34}
      />
      <span className="text-md font-semibold">{displayName}</span>
    </Link>
  );
}
