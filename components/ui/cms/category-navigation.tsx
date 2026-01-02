'use client';

import * as React from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { LuChevronDown, LuChevronRight, LuFile, LuFolder, LuFolderOpen } from 'react-icons/lu';
import { CategoryType, type CategoryModel } from '@/types/models';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CategoryNavigationProps {
  categories: CategoryModel[];
  className?: string;
}

export function CategoryNavigation({ categories, className }: CategoryNavigationProps) {
  const searchParams = useSearchParams();
  const selectedCategoryId = searchParams.get('categoryId') || categories[0]?.id;

  const sortCategories = React.useCallback((items: CategoryModel[]): CategoryModel[] => {
    return [...items]
      .sort((a, b) => {
        const seqA = a.sequence ?? 0;
        const seqB = b.sequence ?? 0;
        if (seqA !== seqB) return seqA - seqB;
        const dateA = a.lastModifiedDate ? new Date(a.lastModifiedDate).getTime() : 0;
        const dateB = b.lastModifiedDate ? new Date(b.lastModifiedDate).getTime() : 0;
        return dateB - dateA;
      })
      .map((item) => ({
        ...item,
        children: item.children ? sortCategories(item.children) : undefined
      }));
  }, []);

  const sortedCategories = React.useMemo(() => sortCategories(categories), [categories, sortCategories]);

  return (
    <div className={cn('flex h-full flex-col space-y-2', className)}>
      <div className="py-2">
        <h2 className="mb-4 px-2 text-sm font-semibold tracking-tight text-muted-foreground uppercase">
          카테고리
        </h2>
        <ScrollArea className="h-[calc(100vh-280px)]">
          <div className="space-y-1 pr-3">
            {sortedCategories.length === 0 ? (
              <div className="text-muted-foreground px-2 py-4 text-xs text-center italic">
                카테고리가 없습니다.
              </div>
            ) : (
              sortedCategories.map((category) => (
                <CategoryNavItem
                  key={category.id}
                  category={category}
                  selectedId={selectedCategoryId}
                />
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

interface CategoryNavItemProps {
  category: CategoryModel;
  level?: number;
  selectedId?: string | null;
}

function CategoryNavItem({ category, level = 0, selectedId }: CategoryNavItemProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = React.useState(true);
  
  const hasChildren = category.children && category.children.length > 0;
  const isSelected = selectedId === category.id;

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    const params = new URLSearchParams(searchParams.toString());
    params.set('categoryId', category.id!);
    router.push(`${pathname}?${params.toString()}`);
  };

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className="select-none">
      <div
        className={cn(
          'group flex items-center rounded-md px-2 py-1.5 text-sm transition-colors cursor-pointer mb-0.5',
          isSelected 
            ? 'bg-primary text-primary-foreground font-medium shadow-sm' 
            : 'hover:bg-accent hover:text-accent-foreground text-muted-foreground hover:text-foreground'
        )}
        style={{ paddingLeft: `${level * 1.25 + 0.5}rem` }}
        onClick={handleSelect}
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {hasChildren ? (
            <div 
              onClick={toggle} 
              className={cn(
                "p-0.5 rounded transition-colors",
                isSelected ? "hover:bg-primary-foreground/20" : "hover:bg-accent-foreground/10"
              )}
            >
              {isOpen ? (
                <LuChevronDown className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <LuChevronRight className="h-3.5 w-3.5 shrink-0" />
              )}
            </div>
          ) : (
            <div className="w-4.5" />
          )}

          {category.type === CategoryType.STATIC_CONTENT ? (
            <LuFile className={cn('h-4 w-4 shrink-0', isSelected ? 'text-primary-foreground' : 'text-muted-foreground')} />
          ) : (
            isOpen ? (
              <LuFolderOpen className={cn('h-4 w-4 shrink-0', isSelected ? 'text-primary-foreground' : 'text-primary')} />
            ) : (
              <LuFolder className={cn('h-4 w-4 shrink-0', isSelected ? 'text-primary-foreground' : 'text-primary')} />
            )
          )}
          
          <span className="truncate">{category.name}</span>
        </div>
      </div>

      {hasChildren && isOpen && (
        <div className="mt-0.5">
          {category.children!.map((child) => (
            <CategoryNavItem
              key={child.id}
              category={child}
              level={level + 1}
              selectedId={selectedId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
