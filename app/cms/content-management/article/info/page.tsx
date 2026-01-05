import { findCategory, getCategoriesByCurrentSite } from '@/actions/category';

import { ArticleModel, ArticleViewType, CategoryType, PagedModel } from '@/types/models';
import { getApiUrl } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { CmsPagination } from '@/components/ui/cms/pagination';
import { DataTable } from '@/components/ui/data-table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { columns } from './columns';
import { ArticleSearchForm } from './search-form';
import { ArticleViewTypeToggle } from './view-type-toggle';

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
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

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
            <pre className="bg-muted overflow-x-auto rounded-lg p-4 text-sm">
              <code>{article.content}</code>
            </pre>
          </TabsContent>
        </Tabs>
        <div className="mt-6 flex justify-end gap-2">
          {isClient && <ArticleEditDialog article={article} />}
          <Button variant="destructive">삭제</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function ArticleEditDialog({ article, trigger }: { article: ArticleModel; trigger?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [formData, setFormData] = React.useState({
    title: article.title || '',
    content: article.content || '',
    type: article.type || 'GENERAL',
    fixed: article.fixed || false,
    fixedOrder: article.fixedOrder || 0,
    categoryId: article.categoryId || ''
  });

  const handleUpdate = async () => {
    try {
      const res = await fetch(getApiUrl(`/articles/${article.id}`), {
        method: 'POST', // ArticleApiController.java line 50 confirms POST for update with /{id}
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setOpen(false);
        window.location.reload();
      } else {
        alert('게시글 수정에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('오류가 발생했습니다.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger || <Button variant="outline">수정</Button>}</DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>게시글 수정</DialogTitle>
          <DialogDescription>게시글 정보를 수정합니다.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">제목</Label>
            <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="content">본문 (HTML)</Label>
            <textarea
              id="content"
              className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[200px] w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox id="fixed" checked={formData.fixed} onCheckedChange={(checked) => setFormData({ ...formData, fixed: !!checked })} />
              <Label htmlFor="fixed">상단 고정</Label>
            </div>
            {formData.fixed && (
              <div className="flex items-center gap-2">
                <Label htmlFor="fixedOrder">고정 순서</Label>
                <Input
                  id="fixedOrder"
                  type="number"
                  className="w-20"
                  value={formData.fixedOrder}
                  onChange={(e) => setFormData({ ...formData, fixedOrder: parseInt(e.target.value) || 0 })}
                />
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            취소
          </Button>
          <Button onClick={handleUpdate}>저장</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
            <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px]">
              수정
            </Button>
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive h-7 px-2 text-[11px]">
              삭제
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
