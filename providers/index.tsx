import { ReduxProvider } from '@/providers/redux-provider';
import { ThemeProvider } from '@/providers/theme';

import { ViewTransitions } from '@/lib/transition';
import { AuthGuard } from '@/components/auth/auth-guard';

export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ReduxProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <AuthGuard>
          <ViewTransitions>{children}</ViewTransitions>
        </AuthGuard>
      </ThemeProvider>
    </ReduxProvider>
  );
};
