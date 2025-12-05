'use client';

import { usePathname } from 'next/navigation';
import { FaCircleInfo, FaPenToSquare, FaSitemap } from 'react-icons/fa6';

import { ArticleBreadcrumb } from '@/components/article/breadcrumb';

export default function SiteManagementPage() {
  const pathname = usePathname();
  const paths = pathname.split('/').filter(Boolean);
  return (
    <div className="animate-in fade-in space-y-8 p-8 duration-500">
      <ArticleBreadcrumb paths={paths} />
      {/* Header Section */}
      <div className="space-y-4 border-b pb-8">
        <h1 className="text-foreground text-5xl font-extrabold tracking-tight">사이트 관리</h1>
        <p className="text-muted-foreground text-lg">현재 선택된 사이트의 기본 정보를 확인하고 수정할 수 있는 관리 페이지입니다.</p>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* Feature Card 1: Site Info */}
        <div className="bg-card text-card-foreground rounded-xl border p-6 shadow-sm transition-all hover:shadow-md">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
            <FaCircleInfo className="text-2xl text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="mb-2 text-xl font-semibold">사이트 정보 조회</h2>
          <p className="text-muted-foreground mb-4">사이트의 주요 설정 정보를 한눈에 확인할 수 있습니다.</p>
          <ul className="text-muted-foreground list-inside list-disc space-y-2 text-sm">
            <li>도메인 및 기본 URL 설정 확인</li>
            <li>사이트 이름 및 설명</li>
            <li>운영자 연락처 및 주소 정보</li>
            <li>사이트 대표 로고 및 파비콘</li>
          </ul>
        </div>

        {/* Feature Card 2: Site Edit */}
        <div className="bg-card text-card-foreground rounded-xl border p-6 shadow-sm transition-all hover:shadow-md">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
            <FaPenToSquare className="text-2xl text-green-600 dark:text-green-400" />
          </div>
          <h2 className="mb-2 text-xl font-semibold">사이트 정보 수정</h2>
          <p className="text-muted-foreground mb-4">변경이 필요한 사이트 정보를 실시간으로 업데이트할 수 있습니다.</p>
          <ul className="text-muted-foreground list-inside list-disc space-y-2 text-sm">
            <li>브랜드 변경에 따른 사이트 이름 수정</li>
            <li>운영 정책 변경 시 설명 업데이트</li>
            <li>고객 응대용 연락처 및 주소 변경</li>
            <li>SEO 최적화를 위한 메타 정보 관리</li>
          </ul>
        </div>
      </div>

      {/* Additional Info Section */}
      <div className="bg-muted/50 mt-8 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="mt-1">
            <FaSitemap className="text-muted-foreground text-xl" />
          </div>
          <div>
            <h3 className="text-foreground mb-2 font-semibold">관리자 권한 안내</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              사이트 관리 메뉴는 <strong>사이트 관리자(Site Admin)</strong> 이상의 권한을 가진 사용자에게만 노출됩니다.
              <br />
              정보 수정 시 변경 사항은 즉시 반영되므로 신중하게 작업해 주시기 바랍니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
