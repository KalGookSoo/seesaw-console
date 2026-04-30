import * as React from 'react';
import { useAuth } from '@/src/features/auth/hooks/useAuth';
import { siteService } from '@/src/features/site/services/site-service';
import { FaCircleInfo, FaGlobe, FaMapLocationDot, FaPhone, FaTag } from 'react-icons/fa6';
import { Navigate } from 'react-router-dom';



import type { CodeModel } from '@/types/models';





export function SiteInfoPage() {
  const { currentSite } = useAuth();
  const [codes, setCodes] = React.useState<CodeModel[]>([]);

  React.useEffect(() => {
    void siteService
      .getDistributionCodes({ name: 'SITE_DISTRIBUTION', isNested: false })
      .then(setCodes)
      .catch((error) => console.error('Failed to load distribution codes:', error));
  }, []);

  if (!currentSite) {
    return <Navigate to="/sign-in/sites" replace />;
  }

  const distribution = codes.find((code) => code.id === currentSite.distributionCode)?.description ?? currentSite.distributionCode ?? '-';

  return (
    <div className="animate-in fade-in space-y-8 duration-500">
      <div className="space-y-2 border-b pb-6">
        <h1 className="text-foreground text-3xl font-bold tracking-tight">사이트 정보</h1>
        <p className="text-muted-foreground">
          현재 선택된 <span className="text-primary font-semibold">{currentSite.name}</span> 사이트의 상세 정보를 확인합니다.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <FaCircleInfo className="text-primary" />
              기본 정보
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <InfoField label="사이트 이름" value={currentSite.name} />
              <InfoField label="도메인 이름" value={currentSite.domainName} icon={<FaGlobe className="text-muted-foreground text-sm" />} />
              <InfoField label="설명" value={currentSite.description || '-'} className="md:col-span-2" multiline />
            </div>
          </section>

          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <FaMapLocationDot className="text-primary" />
              연락처 및 위치
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <InfoField
                label="연락처"
                value={currentSite.contactNumber || '-'}
                icon={<FaPhone className="text-muted-foreground text-sm" />}
              />
              <InfoField label="우편번호" value={currentSite.address?.zipcode || '-'} />
              <InfoField label="주소" value={currentSite.address?.value || '-'} className="md:col-span-2" />
            </div>
          </section>

          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <FaTag className="text-primary" />
              콘텐츠 설정
            </h2>
            <div className="space-y-6">
              <InfoField label="소개글" value={currentSite.intro || '-'} multiline />
              <InfoField label="본문 내용" value={currentSite.content || '-'} multiline />
              <div className="space-y-2">
                <label className="text-muted-foreground text-sm font-medium">태그</label>
                <div className="bg-muted/50 text-foreground flex flex-wrap gap-2 rounded-md border p-3">
                  {currentSite.tags
                    ? currentSite.tags.split(',').map((tag) => (
                        <span key={tag.trim()} className="bg-background text-muted-foreground rounded-full border px-2 py-1 text-xs">
                          #{tag.trim()}
                        </span>
                      ))
                    : '-'}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-semibold">설정 상태</h2>
            <div className="space-y-4">
              <StatusRow label="분류 코드" value={distribution} />
              <StatusRow
                label="검색엔진 노출"
                value={currentSite.searchEngineExposed ? '허용' : '차단'}
                enabled={currentSite.searchEngineExposed}
              />
              <StatusRow label="이미지 노출" value={currentSite.imageExposed ? '허용' : '차단'} enabled={currentSite.imageExposed} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function InfoField({
  label,
  value,
  icon,
  className,
  multiline = false
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  className?: string;
  multiline?: boolean;
}) {
  return (
    <div className={className ? `space-y-2 ${className}` : 'space-y-2'}>
      <label className="text-muted-foreground text-sm font-medium">{label}</label>
      <div
        className={`bg-muted/50 text-foreground rounded-md border p-3 ${icon ? 'flex items-center gap-2' : ''} ${multiline ? 'min-h-[80px] whitespace-pre-wrap' : ''}`}
      >
        {icon}
        {value}
      </div>
    </div>
  );
}

function StatusRow({ label, value, enabled }: { label: string; value: string; enabled?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
      <span className="text-sm font-medium">{label}</span>
      <span
        className={
          enabled === undefined
            ? 'bg-secondary text-secondary-foreground rounded px-2 py-1 font-mono text-xs'
            : `rounded-full px-2 py-0.5 text-xs font-medium ${
                enabled
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`
        }
      >
        {value}
      </span>
    </div>
  );
}
