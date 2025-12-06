import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { FaCircleInfo, FaGlobe, FaMapLocationDot, FaPhone, FaTag } from 'react-icons/fa6';

import type { CodeModel, SiteModel } from '@/types/models';
import { getApiUrl } from '@/lib/api';

export default async function SiteInfoPage() {
  // 서버 컴포넌트: 쿠키에서 현재 사이트 정보를 복원
  const cookieStore = await cookies();
  const raw = cookieStore.get('current_site')?.value;
  if (!raw) {
    // 미들웨어가 대부분의 케이스를 처리하지만, 방어적으로 리다이렉트
    redirect('/sign-in/sites');
  }
  let currentSite: SiteModel;
  try {
    currentSite = JSON.parse(decodeURIComponent(raw!)) as SiteModel;
  } catch {
    redirect('/sign-in/sites');
  }

  const res: Response = await fetch(getApiUrl('/codes?name=SITE_DISTRIBUTION'), {
    next: { revalidate: 3600 }
  });
  const { codes } = (await res.json()) as { codes: CodeModel[] };
  const distribution = codes.find((code: CodeModel) => code.id === currentSite.distributionCode)?.description;
  return (
    <div className="animate-in fade-in space-y-8 p-8 duration-500">
      {/* Header */}
      <div className="space-y-2 border-b pb-6">
        <h1 className="text-foreground text-3xl font-bold tracking-tight">사이트 정보</h1>
        <p className="text-muted-foreground">
          현재 선택된 <span className="text-primary font-semibold">{currentSite.name}</span> 사이트의 상세 정보를 확인합니다.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Main Info */}
        <div className="space-y-8 lg:col-span-2">
          {/* Basic Info Card */}
          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <FaCircleInfo className="text-primary" />
              기본 정보
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-muted-foreground text-sm font-medium">사이트 이름</label>
                <div className="bg-muted/50 text-foreground rounded-md border p-3">{currentSite.name}</div>
              </div>
              <div className="space-y-2">
                <label className="text-muted-foreground text-sm font-medium">도메인 이름</label>
                <div className="bg-muted/50 text-foreground flex items-center gap-2 rounded-md border p-3">
                  <FaGlobe className="text-muted-foreground text-sm" />
                  {currentSite.domainName}
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-muted-foreground text-sm font-medium">설명</label>
                <div className="bg-muted/50 text-foreground min-h-[80px] rounded-md border p-3">{currentSite.description || '-'}</div>
              </div>
            </div>
          </section>

          {/* Contact & Location Card */}
          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <FaMapLocationDot className="text-primary" />
              연락처 및 위치
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-muted-foreground text-sm font-medium">연락처</label>
                <div className="bg-muted/50 text-foreground flex items-center gap-2 rounded-md border p-3">
                  <FaPhone className="text-muted-foreground text-sm" />
                  {currentSite.contactNumber || '-'}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-muted-foreground text-sm font-medium">우편번호</label>
                <div className="bg-muted/50 text-foreground rounded-md border p-3">{currentSite.address?.zipcode || '-'}</div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-muted-foreground text-sm font-medium">주소</label>
                <div className="bg-muted/50 text-foreground rounded-md border p-3">{currentSite.address?.value || '-'}</div>
              </div>
            </div>
          </section>

          {/* Content Info Card */}
          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <FaTag className="text-primary" />
              콘텐츠 설정
            </h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-muted-foreground text-sm font-medium">소개글</label>
                <div className="bg-muted/50 text-foreground min-h-[60px] rounded-md border p-3">{currentSite.intro || '-'}</div>
              </div>
              <div className="space-y-2">
                <label className="text-muted-foreground text-sm font-medium">본문 내용</label>
                <div className="bg-muted/50 text-foreground min-h-[100px] rounded-md border p-3 whitespace-pre-wrap">
                  {currentSite.content || '-'}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-muted-foreground text-sm font-medium">태그</label>
                <div className="bg-muted/50 text-foreground flex flex-wrap gap-2 rounded-md border p-3">
                  {currentSite.tags
                    ? currentSite.tags.split(',').map((tag, index) => (
                        <span key={index} className="bg-background text-muted-foreground rounded-full border px-2 py-1 text-xs">
                          #{tag.trim()}
                        </span>
                      ))
                    : '-'}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Settings & Status */}
        <div className="space-y-8">
          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-semibold">설정 상태</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                <span className="text-sm font-medium">분류 코드</span>
                <span className="bg-secondary text-secondary-foreground rounded px-2 py-1 font-mono text-xs">{distribution}</span>
              </div>
              <div className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                <span className="text-sm font-medium">검색엔진 노출</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    currentSite.searchEngineExposed
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}
                >
                  {currentSite.searchEngineExposed ? '허용' : '차단'}
                </span>
              </div>
              <div className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                <span className="text-sm font-medium">이미지 노출</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    currentSite.imageExposed
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}
                >
                  {currentSite.imageExposed ? '허용' : '차단'}
                </span>
              </div>
            </div>
          </section>

          <section className="bg-muted/30 rounded-xl border p-6">
            <h3 className="text-foreground mb-2 font-semibold">정보 수정 안내</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              사이트 정보 수정은 상단 &#39;수정하기&#39; 버튼을 통해 가능합니다. (준비 중)
              <br />
              중요한 설정 변경 시 사이트 운영에 영향을 줄 수 있으니 주의해주세요.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
