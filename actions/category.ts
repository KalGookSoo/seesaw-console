import { getCurrentSite } from '@/actions/site';



import { CategoryModel } from '@/types/models';
import { getApiUrl } from '@/lib/api';





/**
 * 현재 사이트의 카테고리 목록을 조회합니다.
 */
export async function getCategoriesByCurrentSite(): Promise<CategoryModel[]> {
  const currentSite = await getCurrentSite();
  if (!currentSite?.id) {
    return [];
  }
  const res = await fetch(getApiUrl(`/categories/by-site-id/${currentSite.id}`), { cache: 'no-store' });

  if (!res.ok) {
    throw new Error('카테고리 정보를 불러오는데 실패했습니다.');
  }

  const { categories } = (await res.json()) as { categories: CategoryModel[] };
  return categories;
}

/**
 * 카테고리 트리에서 특정 ID를 가진 카테고리를 찾습니다.
 */
export function findCategory(categories: CategoryModel[], id: string): CategoryModel | undefined {
  for (const _category of categories) {
    if (_category.id === id) return _category;
    if (_category.children && _category.children.length > 0) {
      const found = findCategory(_category.children, id);
      if (found) return found;
    }
  }
  return undefined;
}
