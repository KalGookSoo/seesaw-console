import * as React from 'react';
import { useAuth } from '@/src/features/auth/hooks/useAuth';
import { contentService } from '@/src/features/content/services/content-service';
import { Navigate } from 'react-router-dom';

import type { CategoryModel } from '@/types/models';
import { CategoryTree } from '@/components/ui/cms/category-tree';
import { Separator } from '@/components/ui/separator';

export function CategoryInfoPage() {
  const { currentSite } = useAuth();
  const [categories, setCategories] = React.useState<CategoryModel[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const loadCategories = React.useCallback(async () => {
    if (!currentSite?.id) return;
    try {
      setError(null);
      setCategories(await contentService.getCategoriesBySite(currentSite.id));
    } catch (loadError) {
      console.error(loadError);
      setError('카테고리 정보를 불러오는데 실패했습니다.');
    }
  }, [currentSite?.id]);

  React.useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  if (!currentSite?.id) {
    return <Navigate to="/sign-in/sites" replace />;
  }

  return (
    <>
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">카테고리 정보</h1>
        <p className="text-sm">카테고리를 관리합니다.</p>
        <Separator />
      </div>
      <div className="p-4">
        {error ? (
          <div className="text-destructive text-sm">{error}</div>
        ) : (
          <CategoryTree categories={categories} siteId={currentSite.id} onChanged={loadCategories} />
        )}
      </div>
    </>
  );
}
