import * as React from 'react';

import { Separator } from '@/components/ui/separator';
import { Typography } from '@/components/ui/typography';

export default function SiteManagementPage() {
  return (
    <>
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">title</h1>
        <p className="text-sm">description</p>
        <Separator />
      </div>
      <Typography>
        <section>content</section>
        {/*<Pagination pathname={pathname} />*/}
      </Typography>
    </>
  );
}
