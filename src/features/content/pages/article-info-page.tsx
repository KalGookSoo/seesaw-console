import * as React from 'react';
import { useAuth } from '@/src/features/auth/hooks/useAuth';
import { contentService, findCategory } from '@/src/features/content/services/content-service';
import { LuLayoutGrid, LuList, LuSearch } from 'react-icons/lu';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';

import { ArticleViewType, CategoryType, type ArticleModel, type CategoryModel, type PagedModel } from '@/types/models';
import { getApiBaseUrl } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CategoryNavigation } from '@/components/ui/cms/category-navigation';
import { CmsPagination } from '@/components/ui/cms/pagination';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ArticleInfoPage() {
  const { currentSite } = useAuth();
  const [categories, setCategories] = React.useState<CategoryModel[]>([]);
  const [categoriesError, setCategoriesError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!currentSite?.id) return;
    void contentService
      .getCategoriesBySite(currentSite.id)
      .then(setCategories)
      .catch((error) => {
        console.error(error);
        setCategoriesError('카테고리 정보를 불러오는데 실패했습니다.');
      });
  }, [currentSite?.id]);

  if (!currentSite?.id) {
    return <Navigate to="/sign-in/sites" replace />;
  }

  if (categoriesError) {
    return <div className="text-destructive">{categoriesError}</div>;
  }

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex flex-col space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">게시글 관리</h1>
          <p className="text-muted-foreground">카테고리를 선택하여 게시글을 관리하세요</p>
        </div>
      </div>

      <Separator />

      <div className="relative flex flex-1 gap-6 overflow-hidden">
        <aside className="w-64 shrink-0 overflow-hidden border-r pr-4">
          <CategoryNavigation categories={categories} />
        </aside>
        <main className="flex-1 overflow-auto">
          <ArticlePanel categories={categories} />
        </main>
      </div>
    </div>
  );
}

function ArticlePanel({ categories }: { categories: CategoryModel[] }) {
  const [searchParams] = useSearchParams();
  const categoryId = searchParams.get('categoryId');
  const selectedCategory = categoryId ? findCategory(categories, categoryId) : categories[0];
  const [loading, setLoading] = React.useState(false);
  const [pagedArticles, setPagedArticles] = React.useState<PagedModel<ArticleModel> | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!selectedCategory?.id) return;

    async function fetchArticles() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set('categoryId', selectedCategory.id!);
        ['keyField', 'keyWord', 'page', 'size', 'sort'].forEach((key) => {
          const value = searchParams.get(key);
          if (value) params.set(key, value);
        });
        setPagedArticles(await contentService.getArticles(params));
      } catch (fetchError) {
        console.error(fetchError);
        setError('게시글 정보를 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    }

    void fetchArticles();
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
      ) : (
        <BoardView
          articles={pagedArticles?.content || []}
          totalElements={pagedArticles?.page?.totalElements || 0}
          totalPages={pagedArticles?.page?.totalPages || 0}
          currentPage={pagedArticles?.page?.number || 0}
          viewType={viewType}
        />
      )}
    </div>
  );
}

function ArticleSearchForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [keyField, setKeyField] = React.useState(searchParams.get('keyField') || 'title');
  const [keyWord, setKeyWord] = React.useState(searchParams.get('keyWord') || '');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (keyWord) {
      params.set('keyField', keyField);
      params.set('keyWord', keyWord);
    } else {
      params.delete('keyField');
      params.delete('keyWord');
    }
    params.delete('page');
    navigate(`?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className="flex items-center gap-2">
      <Select value={keyField} onChange={(e) => setKeyField(e.target.value)} className="h-9 w-[120px]">
        <option value="title">제목</option>
        <option value="content">내용</option>
        <option value="createdBy">작성자</option>
      </Select>
      <div className="relative max-w-sm flex-1">
        <Input placeholder="검색어를 입력하세요..." value={keyWord} onChange={(e) => setKeyWord(e.target.value)} className="h-9 pr-9" />
        <Button
          type="submit"
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground absolute top-0 right-0 h-9 w-9"
        >
          <LuSearch className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}

function ArticleViewTypeToggle() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const viewType = (searchParams.get('viewType') as ArticleViewType) || ArticleViewType.TABLE;

  const handleToggle = (type: ArticleViewType) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('viewType', type);
    navigate(`?${params.toString()}`);
  };

  return (
    <div className="flex items-center rounded-md border p-1">
      <Button
        variant={viewType === ArticleViewType.TABLE ? 'secondary' : 'ghost'}
        size="sm"
        className="h-7 px-2"
        onClick={() => handleToggle(ArticleViewType.TABLE)}
      >
        <LuList className="mr-1.5 h-4 w-4" />
        목록
      </Button>
      <Button
        variant={viewType === ArticleViewType.CARD ? 'secondary' : 'ghost'}
        size="sm"
        className="h-7 px-2"
        onClick={() => handleToggle(ArticleViewType.CARD)}
      >
        <LuLayoutGrid className="mr-1.5 h-4 w-4" />
        카드
      </Button>
    </div>
  );
}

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
      </CardContent>
    </Card>
  );
}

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
          <CardTitle>게시글 목록</CardTitle>
          <CardDescription>총 {totalElements}개의 게시글</CardDescription>
        </CardHeader>
        <CardContent>
          {viewType === ArticleViewType.TABLE ? <ArticleTable articles={articles} /> : <CardListView articles={articles} />}
          <CmsPagination totalPages={totalPages} currentPage={currentPage} />
        </CardContent>
      </Card>
    </div>
  );
}

function ArticleTable({ articles }: { articles: ArticleModel[] }) {
  if (articles.length === 0) {
    return <div className="text-muted-foreground rounded-md border border-dashed py-12 text-center text-sm">결과가 없습니다.</div>;
  }

  return (
    <div className="overflow-hidden rounded-md border">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr className="border-b">
            <th className="px-3 py-2 text-left">상태</th>
            <th className="px-3 py-2 text-left">제목</th>
            <th className="px-3 py-2 text-left">작성자</th>
            <th className="px-3 py-2 text-left">작성일</th>
            <th className="px-3 py-2 text-right">조회</th>
            <th className="px-3 py-2 text-right">댓글</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((article) => (
            <tr key={article.id} className="border-b last:border-0">
              <td className="px-3 py-2">
                <div className="flex gap-1">
                  {article.fixed && <Badge className="text-xs">고정</Badge>}
                  <Badge variant={article.exposed ? 'outline' : 'secondary'} className="text-xs">
                    {article.exposed ? '노출' : '비노출'}
                  </Badge>
                </div>
              </td>
              <td className="px-3 py-2 font-medium">{article.title}</td>
              <td className="px-3 py-2">{article.createdBy}</td>
              <td className="px-3 py-2">{article.createdDate ? new Date(article.createdDate).toLocaleDateString('ko-KR') : '-'}</td>
              <td className="px-3 py-2 text-right">{article.views?.length || 0}</td>
              <td className="px-3 py-2 text-right">{article.replies?.length || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CardListView({ articles }: { articles: ArticleModel[] }) {
  if (articles.length === 0) {
    return <div className="text-muted-foreground rounded-md border border-dashed py-12 text-center text-sm">결과가 없습니다.</div>;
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
              <Badge variant={article.exposed ? 'secondary' : 'outline'} className="shrink-0">
                {article.exposed ? '노출' : '비노출'}
              </Badge>
            </div>
            <CardTitle className="line-clamp-2 text-base">{article.title}</CardTitle>
            <CardDescription>{article.createdBy}</CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground line-clamp-3 p-4 pt-0 text-sm">
            {article.content?.replace(/<[^>]*>/g, '') || '내용 없음'}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
