'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LuChevronLeft, LuChevronRight, LuChevronsLeft, LuChevronsRight } from 'react-icons/lu';
import { Button } from '@/components/ui/button';

interface CmsPaginationProps {
  totalPages: number;
  currentPage: number; // 0-indexed
}

export function CmsPagination({ totalPages, currentPage }: CmsPaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`?${params.toString()}`);
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center space-x-2 py-4">
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={() => handlePageChange(0)}
        disabled={currentPage === 0}
      >
        <LuChevronsLeft className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 0}
      >
        <LuChevronLeft className="h-4 w-4" />
      </Button>
      
      <div className="text-sm font-medium">
        Page {currentPage + 1} of {totalPages}
      </div>

      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage >= totalPages - 1}
      >
        <LuChevronRight className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={() => handlePageChange(totalPages - 1)}
        disabled={currentPage >= totalPages - 1}
      >
        <LuChevronsRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
