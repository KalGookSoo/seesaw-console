import * as React from 'react';
import { Alert } from '@/services/alert';
import { useAuth } from '@/src/features/auth/hooks/useAuth';
import { siteService } from '@/src/features/site/services/site-service';
import { FaPlus } from 'react-icons/fa6';
import { useNavigate } from 'react-router-dom';

import type { SiteModel } from '@/types/models';
import { Spinner } from '@/components/ui/spinner';

export function SiteSelectPage() {
  const navigate = useNavigate();
  const { selectSite } = useAuth();
  const [loading, setLoading] = React.useState(false);
  const [sites, setSites] = React.useState<SiteModel[]>([]);

  React.useEffect(() => {
    let mounted = true;

    async function fetchSites() {
      setLoading(true);
      try {
        const data = await siteService.getSites();
        if (mounted) setSites(data);
      } catch (error) {
        Alert.handleApiError(error, '사이트 목록 조회 실패');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void fetchSites();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center">
        <Spinner size={48} className="text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background animate-in fade-in flex min-h-screen flex-col items-center justify-center p-8 duration-500">
      <h1 className="text-foreground mb-12 text-3xl font-medium md:text-5xl">사이트를 선택하세요</h1>

      <div className="flex flex-wrap justify-center gap-8">
        {sites.map((site) => (
          <button
            key={site.id}
            type="button"
            onClick={() => selectSite(site)}
            className="group flex cursor-pointer flex-col items-center gap-4"
          >
            <div className="bg-muted group-hover:ring-primary relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-md transition-all duration-200 group-hover:ring-2 md:h-40 md:w-40">
              <div className="from-primary/20 to-secondary/20 absolute inset-0 bg-linear-to-br" />
              <span className="text-foreground/80 z-10 text-5xl font-bold">{site.name.charAt(0)}</span>
            </div>
            <span className="text-muted-foreground group-hover:text-foreground text-lg transition-colors">{site.name}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => navigate('/sign-in/sites/new')}
          className="group flex cursor-pointer flex-col items-center gap-4"
        >
          <div className="group-hover:bg-muted group-hover:border-muted-foreground/50 flex h-32 w-32 items-center justify-center rounded-md border-2 border-transparent bg-transparent transition-all duration-200 md:h-40 md:w-40">
            <div className="bg-muted group-hover:bg-background rounded-full p-4 transition-colors">
              <FaPlus className="text-muted-foreground group-hover:text-foreground text-3xl transition-colors" />
            </div>
          </div>
          <span className="text-muted-foreground group-hover:text-foreground text-lg transition-colors">사이트 추가</span>
        </button>
      </div>
    </div>
  );
}
