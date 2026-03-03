'use client';

import { ColumnDef } from '@tanstack/react-table';
import { LuEllipsis } from 'react-icons/lu';

import { ArticleModel } from '@/types/models';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import { ArticleEditDialog } from './edit-dialog';

export const columns: ColumnDef<ArticleModel>[] = [
  {
    accessorKey: 'exposed',
    header: '상태',
    cell: ({ row }) => {
      const article = row.original;
      return (
        <div className="flex flex-col gap-1">
          {article.fixed && (
            <Badge variant="default" className="text-xs">
              고정
            </Badge>
          )}
          <Badge variant={article.exposed ? 'outline' : 'secondary'} className="w-fit text-xs">
            {article.exposed ? '노출' : '비노출'}
          </Badge>
        </div>
      );
    }
  },
  {
    accessorKey: 'title',
    header: '제목',
    cell: ({ row }) => {
      const article = row.original;
      return (
        <div className="flex items-center gap-2 font-medium">
          {article.title}
          {article.replies && article.replies.length > 0 && (
            <span className="text-muted-foreground text-xs">[{article.replies.length}]</span>
          )}
        </div>
      );
    }
  },
  {
    accessorKey: 'createdBy',
    header: '작성자'
  },
  {
    accessorKey: 'createdDate',
    header: '작성일',
    cell: ({ row }) => {
      const date = row.getValue('createdDate') as string;
      if (!date) return '-';
      return new Date(date).toLocaleDateString('ko-KR', {
        year: '2-digit',
        month: '2-digit',
        day: '2-digit'
      });
    }
  },
  {
    id: 'views',
    header: '조회',
    accessorFn: (row) => row.views?.length || 0,
    cell: ({ row }) => <div className="text-center">{row.original.views?.length || 0}</div>
  },
  {
    id: 'replies',
    header: '댓글',
    accessorFn: (row) => row.replies?.length || 0,
    cell: ({ row }) => <div className="text-center">{row.original.replies?.length || 0}</div>
  },
  {
    id: 'actions',
    header: '관리',
    cell: ({ row }) => {
      const article = row.original;
      return (
        <div className="flex justify-center">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <LuEllipsis className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[120px] p-2">
              <div className="flex flex-col gap-1">
                <ArticleEditDialog
                  article={article}
                  trigger={
                    <Button variant="ghost" size="sm" className="justify-start font-normal">
                      수정
                    </Button>
                  }
                />
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive justify-start font-normal">
                  삭제
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      );
    }
  }
];
