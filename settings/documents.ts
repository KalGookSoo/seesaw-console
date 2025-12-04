import { Paths } from "@/lib/pageroutes"

export const Documents: Paths[] = [
  {
    title: "대시보드",
    href: "/dashboard",
    heading: "Console",
  },
  {
    title: "사이트 관리",
    href: "/site-management",
    items: [
      {
        title: "사이트 정보",
        href: "/info"
      }
    ]
  },
  {
    title: "콘텐트 관리",
    href: "/content-management",
    items: [
      {
        title: "카테고리 관리",
        href: "/category",
      },
      {
        title: "게시글 관리",
        href: "/article",
      },
    ],
  },
  {
    title: "시스템 설정",
    href: "/system-configuration",
    items: [
      {
        title: "메뉴 관리",
        href: "/menu",
      },
    ],
  },
  {
    spacer: true,
  },
  {
    heading: "Introduction",
    title: "Basic Setup",
    href: "/basic-setup",
    items: [
      {
        title: "Installation",
        href: "/installation",
      },
      {
        title: "Setup",
        href: "/setup",
      },
      {
        title: "Changelog",
        href: "/changelog",
      },
    ],
  },
  {
    spacer: true,
  },
  {
    title: "Navigation",
    href: "/navigation",
    heading: "Documents",
  },
  {
    title: "Structure",
    href: "/structure",
    items: [
      {
        title: "Deep",
        href: "/deep",
        items: [
          {
            title: "Deeper",
            href: "/deeper",
            items: [
              {
                title: "Even deeper",
                href: "/even-deeper",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    spacer: true,
  },
  {
    title: "Markdown",
    href: "/markdown",
    heading: "Components",
    items: [
      {
        title: "Cards",
        href: "/cards",
      },
      {
        title: "Diagrams",
        href: "/diagrams",
      },
      {
        title: "Filetree",
        href: "/filetree",
      },
      {
        title: "Lists",
        href: "/lists",
      },
      {
        title: "Maths",
        href: "/maths",
      },
      {
        title: "Notes",
        href: "/notes",
      },
      {
        title: "Steps",
        href: "/steps",
      },
      {
        title: "Table",
        href: "/table",
      },
      {
        title: "Tabs",
        href: "/tabs",
      },
    ],
  },
]
