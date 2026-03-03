'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

import { ArticleModel } from '@/types/models';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ScheduleViewProps {
  articles: ArticleModel[];
}

export function ScheduleView({ articles }: ScheduleViewProps) {
  const [date, setDate] = React.useState<Date | undefined>(new Date());

  // 선택된 날짜의 일정들 필터링
  const selectedDateArticles = articles.filter((article) => {
    if (!article.createdDate || !date) return false;
    const articleDate = new Date(article.createdDate);
    return (
      articleDate.getFullYear() === date.getFullYear() &&
      articleDate.getMonth() === date.getMonth() &&
      articleDate.getDate() === date.getDate()
    );
  });

  // 일정이 있는 날짜들을 표시하기 위한 처리 (선택 사항)
  const scheduledDays = articles
    .map((article) => (article.createdDate ? new Date(article.createdDate) : null))
    .filter((d): d is Date => d !== null);

  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <Card className="h-fit w-fit">
        <CardContent className="p-0">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border shadow"
            modifiers={{
              scheduled: scheduledDays
            }}
            modifiersClassNames={{
              scheduled: 'font-bold text-primary underline'
            }}
          />
        </CardContent>
      </Card>

      <Card className="flex h-[600px] flex-col">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{date ? format(date, 'yyyy년 MM월 dd일', { locale: ko }) : '날짜를 선택하세요'}</span>
            <Badge variant="outline">{selectedDateArticles.length}건</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <ScrollArea className="h-full pr-4">
            {selectedDateArticles.length > 0 ? (
              <div className="space-y-4">
                {selectedDateArticles.map((article) => (
                  <div key={article.id} className="space-y-2 rounded-lg border p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{article.title}</h4>
                      <Badge>{article.createdBy}</Badge>
                    </div>
                    <div
                      className="text-muted-foreground prose prose-sm dark:prose-invert max-w-none text-sm"
                      dangerouslySetInnerHTML={{ __html: article.content || '' }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground flex h-full items-center justify-center italic">해당 날짜에 일정이 없습니다.</div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
