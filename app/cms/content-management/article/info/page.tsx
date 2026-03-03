import { getCategoriesByCurrentSite } from '@/actions/category';

import { ArticleInfoClient } from './article-info-client';

export default async function ArticleInfoPage() {
  // 카테고리 목록은 서버에서 미리 조회하여 클라이언트에 전달 (SEO 및 초기 데이터 구조 형성)
  let categories;
  try {
    categories = await getCategoriesByCurrentSite();
  } catch {
    return <div>카테고리 정보를 불러오는데 실패했습니다.</div>;
  }

  return <ArticleInfoClient initialCategories={categories} />;
}
