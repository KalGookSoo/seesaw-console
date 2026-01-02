import { getApiUrl } from '@/lib/api';
import { ArticleModel, ArticleViewType, CategoryType, PagedModel } from '@/types/models';
import { findCategory, getCategoriesByCurrentSite } from '@/actions/category';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { ArticleSearchForm } from './search-form';
import { ArticleViewTypeToggle } from './view-type-toggle';
import { CmsPagination } from '@/components/ui/cms/pagination';

interface ArticleInfoPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ArticleInfoPage({ searchParams }: ArticleInfoPageProps) {
  const params = await searchParams;
  const categoryId = params.categoryId as string | undefined;

  // 카테고리 목록 조회
  let categories;
  try {
    categories = await getCategoriesByCurrentSite();
  } catch {
    return <div>카테고리 정보를 불러오는데 실패했습니다.</div>;
  }

  const selectedCategory = categoryId ? findCategory(categories, categoryId) : categories[0];

  if (!selectedCategory) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
        <p className="text-muted-foreground">카테고리를 선택해주세요.</p>
      </div>
    );
  }

  // 게시글 목록 조회
  const searchUrl = new URL(getApiUrl('/articles'));
  searchUrl.searchParams.set('categoryId', selectedCategory.id!);
  if (params.keyField) searchUrl.searchParams.set('keyField', params.keyField as string);
  if (params.keyWord) searchUrl.searchParams.set('keyWord', params.keyWord as string);
  if (params.page) searchUrl.searchParams.set('page', params.page as string);
  if (params.size) searchUrl.searchParams.set('size', params.size as string);
  if (params.sort) searchUrl.searchParams.set('sort', params.sort as string);

  // 캐싱 방지 및 데이터 최신화 (옵션)
  const articleRes = await fetch(searchUrl.toString(), { cache: 'no-store' });
  if (!articleRes.ok) {
    return <div>게시글 정보를 불러오는데 실패했습니다.</div>;
  }
  const pagedArticles = (await articleRes.json()) as PagedModel<ArticleModel>;
  const viewType = (params.viewType as ArticleViewType) || ArticleViewType.TABLE;

  return (
    <div className="space-y-6">
      <div className="bg-muted/50 rounded-lg border p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold">{selectedCategory.name}</h3>
            <p className="text-muted-foreground text-sm">{selectedCategory.description}</p>
          </div>
          <div className="bg-primary/10 text-primary rounded-md px-3 py-1 text-xs font-medium">
            {selectedCategory.type === CategoryType.STATIC_CONTENT ? '정적 콘텐츠' : '게시판'}
          </div>
        </div>
      </div>

      {selectedCategory.type === CategoryType.STATIC_CONTENT ? (
        <StaticContentView article={pagedArticles.content[0]} />
      ) : (
        <BoardView 
          articles={pagedArticles.content} 
          totalElements={pagedArticles.page?.totalElements || 0} 
          totalPages={pagedArticles.page?.totalPages || 0}
          currentPage={pagedArticles.page?.number || 0}
          viewType={viewType}
        />
      )}

      {selectedCategory.type !== CategoryType.STATIC_CONTENT && selectedCategory.type !== CategoryType.BOARD && (
        <Card>
          <CardHeader>
            <CardTitle>지원하지 않는 카테고리 타입</CardTitle>
            <CardDescription>현재 선택된 카테고리 타입({selectedCategory.type})은 아직 지원되지 않습니다.</CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}

// 정적 콘텐츠 뷰 (단일 게시글)
function StaticContentView({ article }: { article?: ArticleModel }) {
  if (!article) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <p className="text-muted-foreground">게시글이 없습니다. 새로운 게시글을 작성해주세요.</p>
            <Button className="mt-4">작성하기</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-2xl">{article.title}</CardTitle>
            <CardDescription>
              작성일: {article.createdDate ? new Date(article.createdDate).toLocaleDateString('ko-KR') : '-'} | 조회수:{' '}
              {article.views?.length || 0}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge variant={article.exposed ? 'default' : 'secondary'}>{article.exposed ? '노출' : '비노출'}</Badge>
            <Badge variant="outline">{article.type}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="preview" className="w-full">
          <TabsList>
            <TabsTrigger value="preview">미리보기</TabsTrigger>
            <TabsTrigger value="html">HTML</TabsTrigger>
          </TabsList>
          <TabsContent value="preview" className="mt-4">
            <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: article.content || '' }} />
          </TabsContent>
          <TabsContent value="html" className="mt-4">
            <pre className="bg-muted rounded-lg p-4 text-sm overflow-x-auto">
              <code>{article.content}</code>
            </pre>
          </TabsContent>
        </Tabs>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline">수정</Button>
          <Button variant="destructive">삭제</Button>
        </div>
      </CardContent>
    </Card>
  );
}

// 게시판 뷰 (게시글 목록)
function BoardView({ 
  articles, 
  totalElements, 
  totalPages, 
  currentPage,
  viewType
}: { 
  articles: ArticleModel[]; 
  totalElements: number;
  totalPages: number;
  currentPage: number;
  viewType: ArticleViewType;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <ArticleSearchForm />
        <div className="flex items-center gap-2">
          <ArticleViewTypeToggle />
          <Button>새 게시글 작성</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>게시글 목록</CardTitle>
              <CardDescription>총 {totalElements}개의 게시글</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {viewType === ArticleViewType.TABLE ? (
            <DataTable columns={columns} data={articles} />
          ) : (
            <CardListView articles={articles} />
          )}
          
          <CmsPagination totalPages={totalPages} currentPage={currentPage} />
        </CardContent>
      </Card>
    </div>
  );
}

// 카드 리스트 뷰
function CardListView({ articles }: { articles: ArticleModel[] }) {
  if (articles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border rounded-md border-dashed">
        <p className="text-muted-foreground text-sm">결과가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {articles.map((article) => (
        <Card key={article.id} className="overflow-hidden flex flex-col">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-start justify-between gap-2">
              <Badge variant={article.fixed ? "default" : "outline"} className="shrink-0">
                {article.fixed ? "고정" : "일반"}
              </Badge>
              <div className="flex gap-1">
                <Badge variant={article.exposed ? "secondary" : "destructive"} className="text-[10px] px-1 h-4">
                  {article.exposed ? "노출" : "비노출"}
                </Badge>
              </div>
            </div>
            <CardTitle className="text-base line-clamp-2 mt-2 min-h-10">
              {article.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 flex-1">
            <p className="text-xs text-muted-foreground line-clamp-3 mb-4">
              {article.content?.replace(/<[^>]*>/g, '') || '내용 없음'}
            </p>
            <div className="flex items-center justify-between mt-auto pt-2 border-t text-[10px] text-muted-foreground">
              <span>{article.createdBy}</span>
              <span>{article.createdDate ? new Date(article.createdDate).toLocaleDateString() : ''}</span>
            </div>
          </CardContent>
          <div className="p-2 bg-muted/30 border-t flex justify-end gap-1">
            <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px]">수정</Button>
            <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px] text-destructive hover:text-destructive">삭제</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
