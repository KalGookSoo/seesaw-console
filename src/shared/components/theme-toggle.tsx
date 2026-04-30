import * as React from 'react';
import { LuMoon, LuSun } from 'react-icons/lu';

import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains('dark'));

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <Button variant="outline" size="icon" onClick={() => setDark((value) => !value)} aria-label="Toggle theme">
      {dark ? <LuSun className="h-[1.1rem] w-[1.1rem]" /> : <LuMoon className="h-[1.1rem] w-[1.1rem]" />}
    </Button>
  );
}
