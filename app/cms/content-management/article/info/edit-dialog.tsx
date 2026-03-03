'use client';

import * as React from 'react';

import { ArticleModel } from '@/types/models';
import { getApiUrl } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ArticleEditDialogProps {
  article: ArticleModel;
  trigger?: React.ReactNode;
}

export function ArticleEditDialog({ article, trigger }: ArticleEditDialogProps) {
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
        method: 'POST',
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
              <Checkbox id="fixed" checked={formData.fixed} onChange={(e) => setFormData({ ...formData, fixed: e.target.checked })} />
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
