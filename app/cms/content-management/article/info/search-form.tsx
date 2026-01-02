'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LuSearch } from 'react-icons/lu';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

export function ArticleSearchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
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
    
    // 검색 시 페이지는 1페이지로 리셋
    params.delete('page');
    
    router.push(`?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className="flex items-center gap-2">
      <Select 
        value={keyField} 
        onChange={(e) => setKeyField(e.target.value)}
        className="w-[120px] h-9"
      >
        <option value="title">제목</option>
        <option value="content">내용</option>
        <option value="createdBy">작성자</option>
      </Select>
      <div className="relative flex-1 max-w-sm">
        <Input
          placeholder="검색어를 입력하세요..."
          value={keyWord}
          onChange={(e) => setKeyWord(e.target.value)}
          className="h-9 pr-9"
        />
        <Button 
          type="submit" 
          variant="ghost" 
          size="icon" 
          className="absolute right-0 top-0 h-9 w-9 text-muted-foreground hover:text-foreground"
        >
          <LuSearch className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
