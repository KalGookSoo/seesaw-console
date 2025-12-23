'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { LuChevronDown, LuChevronRight, LuFile, LuFolder, LuFolderOpen } from 'react-icons/lu';



import type { CategoryModel } from '@/types/models';
import { getApiUrl } from '@/lib/api';
import { cn } from '@/lib/utils';





interface CategoryTreeProps {
  accessToken: string;
  categories: CategoryModel[];
  className?: string;
}

export function CategoryTree({ accessToken, categories, className }: CategoryTreeProps) {
  const router = useRouter();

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

  const handleMove = async (draggedId: string, parentId: string) => {
    const category = findCategoryById(categories, draggedId);
    if (!category) return;

    const payload = {
      parentId: parentId,
      sequence: category.sequence || 0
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
        console.log(`[SUCCESS] Category Move: ${draggedId} -> ${parentId}`);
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
      {categories.map((category) => (
        <CategoryItem key={category.id} category={category} onMove={handleMove} />
      ))}
    </div>
  );
}

interface CategoryItemProps {
  category: CategoryModel;
  level?: number;
  onMove: (draggedId: string, targetId: string) => void;
}

function CategoryItem({ category, level = 0, onMove }: CategoryItemProps) {
  const [isOpen, setIsOpen] = React.useState(true);
  const [isOver, setIsOver] = React.useState(false);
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
    setIsOver(true);
  };

  const handleDragLeave = () => {
    setIsOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    const draggedId = e.dataTransfer.getData('categoryId');
    const targetId = category.id;

    if (draggedId && targetId && draggedId !== targetId) {
      onMove(draggedId, targetId);
    }
  };

  return (
    <div className="select-none">
      <div
        draggable
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'hover:bg-accent hover:text-accent-foreground flex items-center rounded-md px-2 py-1.5 text-sm transition-colors',
          hasChildren ? 'cursor-pointer' : 'cursor-default',
          isOver && 'bg-accent/50 outline-primary outline-2 outline-dashed'
        )}
        style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
        onClick={toggle}
      >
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

        <span className="truncate">{category.name}</span>
        {category.description && <span className="text-muted-foreground ml-2 truncate text-xs">{category.description}</span>}
      </div>

      {hasChildren && isOpen && (
        <div className="mt-1">
          {category.children!.map((child) => (
            <CategoryItem key={child.id} category={child} level={level + 1} onMove={onMove} />
          ))}
        </div>
      )}
    </div>
  );
}
