import { AlertProvider } from '@/providers/alert-provider';
import { ViewTransitions } from '@/lib/transition';

interface ProvidersProps {
  children: React.ReactNode;
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  return (
    <AlertProvider>
      <ViewTransitions>{children}</ViewTransitions>
    </AlertProvider>
  );
};
