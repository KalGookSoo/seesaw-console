import { getAuthSession } from '@/actions/auth';

import SitesClientPage from '@/app/sign-in/sites/client-page';

export default async function SitesPage() {
  const session = await getAuthSession();

  return <SitesClientPage accessToken={session.accessToken} />;
}
