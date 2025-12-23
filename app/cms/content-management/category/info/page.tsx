import * as React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuthSession } from '@/actions/auth';

import type { CategoryModel, SiteModel } from '@/types/models';
import { getApiUrl } from '@/lib/api';
import { CategoryTree } from '@/components/ui/cms/category-tree';
import { Separator } from '@/components/ui/separator';

export default async function CategoryInfoPage() {
  const session = await getAuthSession();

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

  const res: Response = await fetch(getApiUrl(`/categories/by-site-id/${currentSite.id}`));
  const { categories } = (await res.json()) as { categories: CategoryModel[] };
  console.log(categories);
  return (
    <>
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">카테고리 정보</h1>
        <p className="text-sm">카테고리를 관리합니다.</p>
        <Separator />
      </div>
      <div className="p-4">
        <CategoryTree accessToken={session.accessToken!} categories={categories} />
      </div>
    </>
  );
}
