'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { LuChevronDown, LuChevronRight, LuFile, LuFolder, LuFolderOpen, LuGripVertical, LuInfo } from 'react-icons/lu';

import type { CategoryModel } from '@/types/models';
import { getApiUrl } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';

interface CategoryTreeProps {
  accessToken: string;
  categories: CategoryModel[];
  className?: string;
}

export function CategoryTree({ accessToken, categories, className }: CategoryTreeProps) {
  const router = useRouter();

  const sortCategories = (items: CategoryModel[]): CategoryModel[] => {
    return [...items]
      .sort((a, b) => {
        // 1. sequence 정렬 (오름차순)
        const seqA = a.sequence ?? 0;
        const seqB = b.sequence ?? 0;
        if (seqA !== seqB) return seqA - seqB;

        // 2. lastModifiedDate 정렬 (내림차순 - 최신순)
        const dateA = a.lastModifiedDate ? new Date(a.lastModifiedDate).getTime() : 0;
        const dateB = b.lastModifiedDate ? new Date(b.lastModifiedDate).getTime() : 0;
        return dateB - dateA;
      })
      .map((item) => ({
        ...item,
        children: item.children ? sortCategories(item.children) : undefined
      }));
  };

  const sortedCategories = React.useMemo(() => sortCategories(categories), [categories]);

  const findCategoryById = (items: CategoryModel[], id: string): CategoryModel | null => {
    for (const item of items) {
      if (item.id === id) return item;
      if (item.children && item.children.length > 0) {
        const found = findCategoryById(item.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const handleMove = async (draggedId: string, parentId: string | null, sequence: number) => {
    const category = findCategoryById(categories, draggedId);
    if (!category) return;

    const payload = {
      parentId: parentId,
      sequence: sequence
    };

    try {
      const res = await fetch(getApiUrl(`/categories/${draggedId}/move`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        console.log(`[SUCCESS] Category Move: ${draggedId} -> Parent: ${parentId}, Sequence: ${sequence}`);
        router.refresh();
      } else {
        const error = await res.text();
        console.error(`[ERROR] Category Move failed: ${error}`);
        alert('카테고리 이동에 실패했습니다.');
      }
    } catch (err) {
      console.error('[ERROR] Category Move error:', err);
      alert('네트워크 오류가 발생했습니다.');
    }
  };

  if (!categories || categories.length === 0) {
    return <div className="text-muted-foreground text-sm">카테고리가 없습니다.</div>;
  }

  return (
    <div className={cn('space-y-1', className)}>
      {sortedCategories.map((category) => (
        <CategoryItem key={category.id} category={category} onMove={handleMove} allCategories={sortedCategories} />
      ))}
    </div>
  );
}

interface CategoryItemProps {
  category: CategoryModel;
  level?: number;
  onMove: (draggedId: string, parentId: string | null, sequence: number) => void;
  allCategories: CategoryModel[];
}

function CategoryItem({ category, level = 0, onMove, allCategories }: CategoryItemProps) {
  const [isOpen, setIsOpen] = React.useState(true);
  const [dropPosition, setDropPosition] = React.useState<'before' | 'inside' | 'after' | null>(null);
  const hasChildren = category.children && category.children.length > 0;

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('categoryId', category.id!);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const threshold = rect.height / 4;

    if (y < threshold) {
      setDropPosition('before');
    } else if (y > rect.height - threshold) {
      setDropPosition('after');
    } else {
      setDropPosition('inside');
    }
  };

  const handleDragLeave = () => {
    setDropPosition(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData('categoryId');
    const targetId = category.id;
    const position = dropPosition;
    setDropPosition(null);

    if (draggedId && targetId && draggedId !== targetId) {
      let newParentId: string | null = category.parentId || null;
      let newSequence = category.sequence || 0;

      if (position === 'inside') {
        newParentId = targetId;
        // 자식들의 가장 마지막 순서 + 1
        const maxChildSeq = category.children?.reduce((max, c) => Math.max(max, c.sequence || 0), -1) ?? -1;
        newSequence = maxChildSeq + 1;
      } else if (position === 'before') {
        newSequence = (category.sequence || 0) - 1;
      } else if (position === 'after') {
        newSequence = (category.sequence || 0) + 1;
      }

      onMove(draggedId, newParentId, newSequence);
    }
  };

  return (
    <div className="select-none">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'group hover:bg-accent hover:text-accent-foreground relative flex items-center rounded-md px-2 py-1.5 text-sm transition-colors',
          hasChildren ? 'cursor-pointer' : 'cursor-default',
          dropPosition === 'inside' && 'bg-accent/50 outline-primary outline-2 outline-dashed'
        )}
        style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
        onClick={toggle}
      >
        {/* Drop Indicators */}
        {dropPosition === 'before' && (
          <div
            className="bg-primary absolute top-0 right-0 left-0 z-10 flex h-0.5 items-center"
            style={{ marginLeft: `${level * 1.5}rem` }}
          >
            <div className="bg-primary -ml-1 h-2 w-2 rounded-full" />
            <div className="bg-primary h-full w-full" />
          </div>
        )}
        {dropPosition === 'after' && (
          <div
            className="bg-primary absolute right-0 bottom-0 left-0 z-10 flex h-0.5 items-center"
            style={{ marginLeft: `${level * 1.5}rem` }}
          >
            <div className="bg-primary -ml-1 h-2 w-2 rounded-full" />
            <div className="bg-primary h-full w-full" />
          </div>
        )}
        <div
          draggable
          onDragStart={handleDragStart}
          onClick={(e) => e.stopPropagation()}
          className="hover:bg-muted mr-1 cursor-grab rounded p-0.5 active:cursor-grabbing"
        >
          <LuGripVertical className="text-muted-foreground h-4 w-4" />
        </div>

        {hasChildren ? (
          isOpen ? (
            <LuChevronDown className="mr-1 h-4 w-4 shrink-0" />
          ) : (
            <LuChevronRight className="mr-1 h-4 w-4 shrink-0" />
          )
        ) : (
          <div className="mr-1 h-4 w-4 shrink-0" />
        )}

        {hasChildren ? (
          isOpen ? (
            <LuFolderOpen className="text-primary mr-2 h-4 w-4 shrink-0" />
          ) : (
            <LuFolder className="text-primary mr-2 h-4 w-4 shrink-0" />
          )
        ) : (
          <LuFile className="text-muted-foreground mr-2 h-4 w-4 shrink-0" />
        )}

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="truncate font-medium">{category.name}</span>
          {category.description && <span className="text-muted-foreground truncate text-xs">{category.description}</span>}
        </div>

        <div className="ml-2 flex items-center opacity-0 transition-opacity group-hover:opacity-100">
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <LuInfo className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent onClick={(e) => e.stopPropagation()}>
              <DialogHeader>
                <DialogTitle>카테고리 상세 정보</DialogTitle>
                <DialogDescription>카테고리의 상세 내용을 확인합니다.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <span className="text-sm font-semibold">이름</span>
                  <span className="col-span-3 text-sm">{category.name}</span>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <span className="text-sm font-semibold">설명</span>
                  <span className="col-span-3 text-sm">{category.description || '-'}</span>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <span className="text-sm font-semibold">타입</span>
                  <span className="col-span-3 text-sm">{category.type}</span>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <span className="text-sm font-semibold">노출 여부</span>
                  <span className="col-span-3 text-sm">{category.exposed ? '노출' : '미노출'}</span>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <span className="text-sm font-semibold">순서</span>
                  <span className="col-span-3 text-sm">{category.sequence}</span>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {hasChildren && isOpen && (
        <div className="mt-1">
          {category.children!.map((child) => (
            <CategoryItem key={child.id} category={child} level={level + 1} onMove={onMove} allCategories={allCategories} />
          ))}
        </div>
      )}
    </div>
  );
}
