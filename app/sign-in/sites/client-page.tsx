'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { logout } from '@/actions/auth';
import { saveSite } from '@/actions/site';
import { FaPlus } from 'react-icons/fa6';

import { SiteModel } from '@/types/models';
import { api } from '@/lib/api-client';
import { Spinner } from '@/components/ui/spinner';

export default function SitesClientPage({ accessToken }: { accessToken: string | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [sites, setSites] = useState<SiteModel[]>([]);
  useEffect(() => {
    if (!accessToken) return;

    const fetchSites = async () => {
      setLoading(true);
      try {
        const data = await api<{ sites: SiteModel[] }>('/sites', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        });
        setSites(data.sites);
      } catch (err: unknown) {
        console.error(err);
        if (err instanceof Error && err.message?.includes('401')) {
          await logout();
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSites();
  }, [accessToken]);

  const handleSiteSelect = async (site: SiteModel) => {
    await saveSite(site);
  };

  const handleAddSite = () => {
    router.push('/sign-in/sites/new');
  };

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
          <div key={site.id} onClick={() => handleSiteSelect(site)} className="group flex cursor-pointer flex-col items-center gap-4">
            <div className="bg-muted group-hover:ring-primary relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-md transition-all duration-200 group-hover:ring-2 md:h-40 md:w-40">
              {/* Placeholder for site image/logo */}
              <div className="from-primary/20 to-secondary/20 absolute inset-0 bg-gradient-to-br" />
              <span className="text-foreground/80 z-10 text-5xl font-bold">{site.name.charAt(0)}</span>
            </div>
            <span className="text-muted-foreground group-hover:text-foreground text-lg transition-colors">{site.name}</span>
          </div>
        ))}

        {/* Add Site Button */}
        <div onClick={handleAddSite} className="group flex cursor-pointer flex-col items-center gap-4">
          <div className="group-hover:bg-muted group-hover:border-muted-foreground/50 flex h-32 w-32 items-center justify-center rounded-md border-2 border-transparent bg-transparent transition-all duration-200 md:h-40 md:w-40">
            <div className="bg-muted group-hover:bg-background rounded-full p-4 transition-colors">
              <FaPlus className="text-muted-foreground group-hover:text-foreground text-3xl transition-colors" />
            </div>
          </div>
          <span className="text-muted-foreground group-hover:text-foreground text-lg transition-colors">사이트 추가</span>
        </div>
      </div>

      <button className="border-muted-foreground/50 text-muted-foreground hover:border-foreground hover:text-foreground mt-16 border px-8 py-2 text-sm font-medium tracking-widest uppercase transition-colors">
        사이트 관리
      </button>
    </div>
  );
}
