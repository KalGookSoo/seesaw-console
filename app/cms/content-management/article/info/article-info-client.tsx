'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { findCategory } from '@/actions/category';

import { ArticleModel, ArticleViewType, CategoryModel, CategoryType, PagedModel } from '@/types/models';
import { getApiBaseUrl } from '@/lib/api';
import { apiFetch } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CmsPagination } from '@/components/ui/cms/pagination';
import { DataTable } from '@/components/ui/data-table';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { columns } from './columns';
import { ArticleEditDialog } from './edit-dialog';
import { ScheduleView } from './schedule-view';
import { ArticleSearchForm } from './search-form';
import { ArticleViewTypeToggle } from './view-type-toggle';

interface ArticleInfoClientProps {
  initialCategories: CategoryModel[];
}

export function ArticleInfoClient({ initialCategories }: ArticleInfoClientProps) {
  const searchParams = useSearchParams();
  const categoryId = searchParams.get('categoryId');

  const [loading, setLoading] = React.useState(true);
  const [pagedArticles, setPagedArticles] = React.useState<PagedModel<ArticleModel> | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const selectedCategory = categoryId ? findCategory(initialCategories, categoryId) : initialCategories[0];

  React.useEffect(() => {
    if (!selectedCategory?.id) return;

    const fetchArticles = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set('categoryId', selectedCategory.id!);

        const keyField = searchParams.get('keyField');
        const keyWord = searchParams.get('keyWord');
        const page = searchParams.get('page');
        const size = searchParams.get('size');
        const sort = searchParams.get('sort');

        if (keyField) params.set('keyField', keyField);
        if (keyWord) params.set('keyWord', keyWord);
        if (page) params.set('page', page);
        if (size) params.set('size', size);
        if (sort) params.set('sort', sort);

        const data = await apiFetch<PagedModel<ArticleModel>>(`/articles?${params.toString()}`);
        setPagedArticles(data);
      } catch (err) {
        console.error(err);
        setError('게시글 정보를 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [selectedCategory?.id, searchParams]);

  if (!selectedCategory) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
        <p className="text-muted-foreground">카테고리를 선택해주세요.</p>
      </div>
    );
  }

  const viewType = (searchParams.get('viewType') as ArticleViewType) || ArticleViewType.TABLE;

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

      {loading ? (
        <Card>
          <CardContent className="flex min-h-[400px] items-center justify-center py-12">
            <Spinner size={40} />
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="text-destructive py-12 text-center">{error}</CardContent>
        </Card>
      ) : selectedCategory.type === CategoryType.STATIC_CONTENT ? (
        <StaticContentView article={pagedArticles?.content?.[0]} />
      ) : selectedCategory.type === CategoryType.SCHEDULE ? (
        <ScheduleView articles={pagedArticles?.content || []} />
      ) : (
        <BoardView
          articles={pagedArticles?.content || []}
          totalElements={pagedArticles?.page?.totalElements || 0}
          totalPages={pagedArticles?.page?.totalPages || 0}
          currentPage={pagedArticles?.page?.number || 0}
          viewType={viewType}
        />
      )}

      {!loading &&
        !error &&
        selectedCategory.type !== CategoryType.STATIC_CONTENT &&
        selectedCategory.type !== CategoryType.BOARD &&
        selectedCategory.type !== CategoryType.SCHEDULE && (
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
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{
                __html: article.content?.replace(/src="\/api\//g, `src="${getApiBaseUrl()}/`) || ''
              }}
            />
          </TabsContent>
          <TabsContent value="html" className="mt-4">
            <pre className="bg-muted overflow-x-auto rounded-lg p-4 text-sm">
              <code>{article.content}</code>
            </pre>
          </TabsContent>
        </Tabs>
        <div className="mt-6 flex justify-end gap-2">
          <ArticleEditDialog article={article} />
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
          {viewType === ArticleViewType.TABLE ? <DataTable columns={columns} data={articles} /> : <CardListView articles={articles} />}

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
      <div className="flex flex-col items-center justify-center rounded-md border border-dashed py-12 text-center">
        <p className="text-muted-foreground text-sm">결과가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {articles.map((article) => (
        <Card key={article.id} className="flex flex-col overflow-hidden">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-start justify-between gap-2">
              <Badge variant={article.fixed ? 'default' : 'outline'} className="shrink-0">
                {article.fixed ? '고정' : '일반'}
              </Badge>
              <div className="flex gap-1">
                <Badge variant={article.exposed ? 'secondary' : 'destructive'} className="h-4 px-1 text-[10px]">
                  {article.exposed ? '노출' : '비노출'}
                </Badge>
              </div>
            </div>
            <CardTitle className="mt-2 line-clamp-2 min-h-10 text-base">{article.title}</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-4 pt-0">
            <p className="text-muted-foreground mb-4 line-clamp-3 text-xs">{article.content?.replace(/<[^>]*>/g, '') || '내용 없음'}</p>
            <div className="text-muted-foreground mt-auto flex items-center justify-between border-t pt-2 text-[10px]">
              <span>{article.createdBy}</span>
              <span>{article.createdDate ? new Date(article.createdDate).toLocaleDateString() : ''}</span>
            </div>
          </CardContent>
          <div className="bg-muted/30 flex justify-end gap-1 border-t p-2">
            <ArticleEditDialog
              article={article}
              trigger={
                <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px]">
                  수정
                </Button>
              }
            />
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive h-7 px-2 text-[11px]">
              삭제
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
