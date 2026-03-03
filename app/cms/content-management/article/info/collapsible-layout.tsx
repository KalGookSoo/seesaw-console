'use client';

import * as React from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface CollapsibleLayoutProps {
  sidebar: React.ReactNode;
  content: React.ReactNode;
}

export function CollapsibleLayout({ sidebar, content }: CollapsibleLayoutProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  return (
    <div className="relative flex flex-1 gap-6 overflow-hidden">
      {/* 사이드바 토글 버튼 */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          'bg-background hover:bg-accent absolute top-2 z-40 h-6 w-6 rounded-full border shadow-md transition-all duration-300',
          isCollapsed ? 'left-0' : 'left-61'
        )}
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? <LuChevronRight className="h-3 w-3" /> : <LuChevronLeft className="h-3 w-3" />}
      </Button>

      {/* 왼쪽 사이드바 */}
      <aside
        className={cn(
          'shrink-0 overflow-hidden border-r pr-4 transition-all duration-300',
          isCollapsed ? 'w-0 border-none pr-0 opacity-0' : 'w-64 opacity-100'
        )}
      >
        <div className="w-64">{sidebar}</div>
      </aside>

      {/* 오른쪽: 콘텐츠 영역 */}
      <main className="flex-1 overflow-auto">{content}</main>
    </div>
  );
}
