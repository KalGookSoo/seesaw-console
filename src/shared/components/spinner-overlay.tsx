import * as React from 'react';
import { spinnerService } from '@/services/spinner';

import { Spinner } from '@/components/ui/spinner';

export function SpinnerOverlay() {
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => spinnerService.subscribe(setLoading), []);

  if (!loading) return null;

  return (
    <div className="bg-background/40 fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-sm">
      <Spinner size={44} />
    </div>
  );
}
