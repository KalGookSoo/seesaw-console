'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { savePermissions } from '@/actions/permission';
import {
  LuChevronDown,
  LuChevronRight,
  LuCircleAlert,
  LuCircleCheck,
  LuFile,
  LuFolder,
  LuFolderOpen,
  LuGripVertical,
  LuPencil,
  LuPlus
} from 'react-icons/lu';

import { CategoryType, type CategoryModel } from '@/types/models';
import type { SavePermissionCommand } from '@/types/permission';
import { getApiUrl } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { PermissionManager } from '@/components/ui/cms/permission-manager';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

interface CategoryTreeProps {
  accessToken: string;
  siteId: string;
  categories: CategoryModel[];
  className?: string;
}

export function CategoryTree({ accessToken, siteId, categories, className }: CategoryTreeProps) {
  const router = useRouter();
  const [alert, setAlert] = React.useState<{
    type: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const showAlert = (type: 'success' | 'error', title: string, message: string) => {
    setAlert({ type, title, message });
    // 자동으로 닫히게 하려면 setTimeout 추가 가능 (선택 사항)
  };

  const sortCategories = React.useCallback((items: CategoryModel[]): CategoryModel[] => {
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
  }, []);

  const sortedCategories = React.useMemo(() => sortCategories(categories), [categories, sortCategories]);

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

  const handleApiError = async (res: Response, defaultMessage: string) => {
    let message = defaultMessage;
    try {
      const errorData = await res.json();
      if (errorData.message) {
        message = errorData.message;
      }
    } catch {
      try {
        const errorText = await res.text();
        if (errorText) {
          message = errorText;
        }
      } catch {
        // 무시
      }
    }
    showAlert('error', '오류 발생', message);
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
        showAlert('success', '성공', '카테고리 이동이 완료되었습니다.');
        router.refresh();
      } else {
        await handleApiError(res, '카테고리 이동에 실패했습니다.');
      }
    } catch (err) {
      console.error('[ERROR] Category Move error:', err);
      showAlert('error', '오류 발생', '네트워크 오류가 발생했습니다.');
    }
  };

  const handleUpdate = async (id: string, data: Partial<CategoryModel>) => {
    try {
      const payload = {
        name: data.name,
        description: data.description,
        type: data.type,
        siteExposed: data.siteExposed,
        siteExposedOrder: data.siteExposedOrder,
        exposed: data.exposed,
        sequence: data.sequence,
        siteId: siteId,
        parentId: data.parentId
      };

      const res = await fetch(getApiUrl(`/categories/${id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showAlert('success', '성공', '카테고리가 수정되었습니다.');
        router.refresh();
      } else {
        await handleApiError(res, '수정 실패');
      }
    } catch {
      showAlert('error', '오류 발생', '네트워크 오류가 발생했습니다.');
    }
  };

  const handleCreate = async (data: Partial<CategoryModel>): Promise<string | void> => {
    try {
      const payload = {
        name: data.name,
        description: data.description,
        type: data.type,
        siteExposed: data.siteExposed,
        siteExposedOrder: data.siteExposedOrder,
        exposed: data.exposed,
        sequence: data.sequence,
        siteId: siteId,
        parentId: data.parentId
      };

      const res = await fetch(getApiUrl('/categories'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        showAlert('success', '성공', '카테고리가 생성되었습니다.');
        return data.category.id;
      } else {
        await handleApiError(res, '생성 실패');
      }
    } catch {
      showAlert('error', '오류 발생', '네트워크 오류가 발생했습니다.');
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      <AlertDialog open={!!alert} onOpenChange={(open) => !open && setAlert(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {alert?.type === 'error' ? (
                <LuCircleAlert className="text-destructive h-5 w-5" />
              ) : (
                <LuCircleCheck className="text-primary h-5 w-5" />
              )}
              {alert?.title}
            </AlertDialogTitle>
            <AlertDialogDescription>{alert?.message}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setAlert(null)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex justify-end">
        <CategoryFormDialog title="루트 카테고리 추가" description="새로운 루트 카테고리를 생성합니다." onSubmit={handleCreate}>
          <Button size="sm">
            <LuPlus className="mr-2 h-4 w-4" />
            루트 카테고리 추가
          </Button>
        </CategoryFormDialog>
      </div>

      <div className="space-y-1">
        {sortedCategories.length === 0 ? (
          <div className="text-muted-foreground text-sm">카테고리가 없습니다.</div>
        ) : (
          sortedCategories.map((category) => (
            <CategoryItem
              key={category.id}
              category={category}
              onMove={handleMove}
              onUpdate={handleUpdate}
              onCreate={handleCreate}
              allCategories={sortedCategories}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface CategoryItemProps {
  category: CategoryModel;
  level?: number;
  onMove: (draggedId: string, parentId: string | null, sequence: number) => void;
  onUpdate: (id: string, data: Partial<CategoryModel>) => Promise<void>;
  onCreate: (data: Partial<CategoryModel>) => Promise<string | void>;
  allCategories: CategoryModel[];
}

function CategoryItem({ category, level = 0, onMove, onUpdate, onCreate, allCategories }: CategoryItemProps) {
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
            <LuChevronDown className="mr-2 h-4 w-4 shrink-0" />
          ) : (
            <LuChevronRight className="mr-2 h-4 w-4 shrink-0" />
          )
        ) : (
          <div className="mr-2 h-4 w-4 shrink-0" />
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

        <div className="ml-2 flex items-center lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100">
          <CategoryFormDialog
            title="카테고리 수정"
            description="카테고리의 정보를 수정합니다."
            category={category}
            onSubmit={(data) => onUpdate(category.id!, data)}
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <LuPencil className="h-4 w-4" />
            </Button>
          </CategoryFormDialog>

          <CategoryFormDialog
            title="하위 카테고리 추가"
            description={`[${category.name}] 하위에 새로운 카테고리를 추가합니다.`}
            onSubmit={(data) => onCreate({ ...data, parentId: category.id })}
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <LuPlus className="h-4 w-4" />
            </Button>
          </CategoryFormDialog>
        </div>
      </div>

      {hasChildren && isOpen && (
        <div className="mt-1">
          {category.children!.map((child) => (
            <CategoryItem
              key={child.id}
              category={child}
              level={level + 1}
              onMove={onMove}
              onUpdate={onUpdate}
              onCreate={onCreate}
              allCategories={allCategories}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface CategoryFormDialogProps {
  category?: CategoryModel;
  title: string;
  description: string;
  onSubmit: (data: Partial<CategoryModel>) => Promise<string | void>;
  children: React.ReactNode;
}

function CategoryFormDialog({ category, title, description, onSubmit, children }: CategoryFormDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [formData, setFormData] = React.useState<Partial<CategoryModel>>({
    name: '',
    description: '',
    type: CategoryType.NONE,
    exposed: true,
    siteExposed: false,
    siteExposedOrder: 0,
    sequence: 0,
    ...category
  });
  const [permissionCommands, setPermissionCommands] = React.useState<SavePermissionCommand[]>([]);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setFormData({
        name: '',
        description: '',
        type: CategoryType.NONE,
        exposed: true,
        siteExposed: false,
        siteExposedOrder: 0,
        sequence: 0,
        ...category
      });
      setPermissionCommands([]);
    }
  }, [open, category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // First, save the category and get the result (potentially an ID)
      const result = await onSubmit(formData);

      // Determine the target ID for permissions
      // If we're in edit mode, use the existing category ID
      // If we're in create mode, use the returned ID from onSubmit
      const targetId = category?.id || (typeof result === 'string' ? result : null);

      // Then, save permissions if we have any
      if (permissionCommands.length > 0 && targetId) {
        try {
          // Update the targetId in the commands with the actual category ID
          const updatedCommands = permissionCommands.map((cmd) => ({
            ...cmd,
            targetId: targetId
          }));

          await savePermissions(updatedCommands);
        } catch (permError) {
          console.error('Failed to save permissions:', permError);
          // Don't block the form close if permission save fails
        }
      }

      setOpen(false);
      router.refresh();
    } catch (error) {
      console.error('Failed to save category:', error);
      // Keep the dialog open on error
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name">이름</Label>
              <Input
                id="name"
                name="name"
                className="col-span-3"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description">설명</Label>
              <Input
                id="description"
                name="description"
                className="col-span-3"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type">타입</Label>
              <div className="col-span-3">
                <Select
                  id="type"
                  name="type"
                  className="col-span-3"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as CategoryType })}
                  required
                >
                  {Object.values(CategoryType).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label>노출 여부</Label>
              <div className="col-span-3 flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="exposed"
                    name="exposed"
                    checked={formData.exposed}
                    onChange={(e) => setFormData({ ...formData, exposed: (e.target as HTMLInputElement).checked })}
                  />
                  <Label htmlFor="exposed" className="cursor-pointer text-xs font-normal">
                    GNB
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="siteExposed"
                    name="siteExposed"
                    checked={formData.siteExposed}
                    onChange={(e) => setFormData({ ...formData, siteExposed: (e.target as HTMLInputElement).checked })}
                  />
                  <Label htmlFor="siteExposed" className="cursor-pointer text-xs font-normal">
                    홈 화면
                  </Label>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="sequence">GNB 정렬 순서</Label>
              <Input
                id="sequence"
                name="sequence"
                type="number"
                className="col-span-3"
                value={formData.sequence || 0}
                onChange={(e) => setFormData({ ...formData, sequence: parseInt(e.target.value) || 0 })}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="siteExposedOrder">홈 화면 노출 순서</Label>
              <Input
                id="siteExposedOrder"
                name="siteExposedOrder"
                type="number"
                className="col-span-3"
                value={formData.siteExposedOrder || 0}
                onChange={(e) => setFormData({ ...formData, siteExposedOrder: parseInt(e.target.value) || 0 })}
              />
            </div>

            {/* Permission Management - Full Width */}
            <div>
              <PermissionManager categoryId={category?.id} onChange={setPermissionCommands} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSaving}>
              취소
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? '저장 중...' : '저장'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
