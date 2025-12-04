import { Paths } from "@/lib/pageroutes"

export const Documents: Paths[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    heading: "Console",
  },
  {
    title: "Site Management",
    href: "/site-management",
  },
  {
    title: "Content Management",
    href: "/content-management",
    items: [
      {
        title: "Category Management",
        href: "/category",
      },
      {
        title: "Article Management",
        href: "/article",
      },
    ],
  },
  {
    title: "System Configuration",
    href: "/system-configuration",
    items: [
      {
        title: "Menu Management",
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
