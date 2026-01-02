import * as React from 'react';
import { getAuthSession } from '@/actions/auth';
import { getCurrentSite } from '@/actions/site';
import { getCategoriesByCurrentSite } from '@/actions/category';
import { CategoryTree } from '@/components/ui/cms/category-tree';
import { Separator } from '@/components/ui/separator';

export default async function CategoryInfoPage() {
  const session = await getAuthSession();

  let currentSite;
  let categories;
  try {
    currentSite = await getCurrentSite();
    categories = await getCategoriesByCurrentSite();
  } catch {
    return <div>사이트 정보를 불러오는데 실패했습니다.</div>;
  }
  return (
    <>
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">카테고리 정보</h1>
        <p className="text-sm">카테고리를 관리합니다.</p>
        <Separator />
      </div>
      <div className="p-4">
        <CategoryTree accessToken={session.accessToken!} categories={categories} siteId={currentSite.id!} />
      </div>
    </>
  );
}
