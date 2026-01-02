'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LuLayoutGrid, LuList } from 'react-icons/lu';
import { Button } from '@/components/ui/button';
import { ArticleViewType } from '@/types/models';

export function ArticleViewTypeToggle() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewType = (searchParams.get('viewType') as ArticleViewType) || ArticleViewType.TABLE;

  const handleToggle = (type: ArticleViewType) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('viewType', type);
    router.push(`?${params.toString()}`);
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
