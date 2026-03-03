import { getCategoriesByCurrentSite } from '@/actions/category';

import { CategoryNavigation } from '@/components/ui/cms/category-navigation';
import { Separator } from '@/components/ui/separator';

import { CollapsibleLayout } from './collapsible-layout';

export interface ArticleInfoLayoutProps {
  children: React.ReactNode;
}

export default async function ArticleInfoLayout({ children }: ArticleInfoLayoutProps) {
  let categories;
  try {
    categories = await getCategoriesByCurrentSite();
  } catch {
    return <div>카테고리 정보를 불러오는데 실패했습니다.</div>;
  }

  return (
    <div className="flex h-full flex-col space-y-6">
      {/* 헤더 영역 */}
      <div className="flex flex-col space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">게시글 관리</h1>
          <p className="text-muted-foreground">카테고리를 선택하여 게시글을 관리하세요</p>
        </div>
      </div>

      <Separator />

      <CollapsibleLayout sidebar={<CategoryNavigation categories={categories} />} content={children} />
    </div>
  );
}
