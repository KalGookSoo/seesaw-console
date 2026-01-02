import { CategoryNavigation } from '@/components/ui/cms/category-navigation';
import { Separator } from '@/components/ui/separator';
import { getCategoriesByCurrentSite } from '@/actions/category';

export interface ArticleInfoLayoutProps {
  children: React.ReactNode;
}

export default async function ArticleInfoLayout({ children }: ArticleInfoLayoutProps) {
  let categories;
  try {
    categories = await getCategoriesByCurrentSite();
  } catch (error) {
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

      <div className="flex flex-1 gap-6 overflow-hidden">
        {/* 왼쪽 사이드바: 카테고리 내비게이션 */}
        <aside className="w-64 shrink-0 border-r pr-4">
          <CategoryNavigation categories={categories} />
        </aside>

        {/* 오른쪽: 콘텐츠 영역 */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
