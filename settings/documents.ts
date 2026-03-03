import { Paths } from '@/lib/pageroutes';

export const Documents: Paths[] = [
  {
    title: '대시보드',
    href: '/cms/dashboard',
    heading: 'Content Management System'
  },
  {
    title: '사이트 관리',
    href: '/cms/site-management',
    items: [
      {
        title: '사이트 정보',
        href: '/info'
      }
    ]
  },
  {
    title: '콘텐트 관리',
    href: '/cms/content-management',
    items: [
      {
        title: '카테고리 관리',
        href: '/category',
        items: [
          {
            title: '카테고리 정보',
            href: '/info'
          }
        ]
      },
      {
        title: '게시글 관리',
        href: '/article',
        items: [
          {
            title: '게시글 정보',
            href: '/info'
          }
        ]
      }
    ]
  },
  {
    title: '시스템 설정',
    href: '/cms/system-configuration',
    items: [
      {
        title: '메뉴 관리',
        href: '/menu'
      }
    ]
  }
];
