import { useAuth } from '@/src/features/auth/hooks/useAuth';
import { SpinnerOverlay } from '@/src/shared/components/spinner-overlay';
import { ThemeToggle } from '@/src/shared/components/theme-toggle';
import { siteService } from '@/src/features/site/services/site-service';
import type { SiteModel } from '@/types/models';
import * as React from 'react';
import { LuAlignLeft, LuLogIn, LuLogOut, LuUser, LuChevronsUpDown, LuCheck } from 'react-icons/lu';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

import { Settings } from '@/types/settings';
import type { Paths } from '@/lib/pageroutes';
import { Routes } from '@/lib/pageroutes';
import { cn } from '@/lib/utils';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { Button, buttonVariants } from '@/components/ui/button';
import { DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTrigger } from '@/components/ui/sheet';

function Logo() {
  const { currentSite } = useAuth();
  const displayName = currentSite?.name || Settings.title;

  return (
    <Link to="/" className="flex items-center gap-2.5">
      <img src={Settings.siteicon} alt={`${displayName} main logo`} className="h-8.5 w-8.5" />
      <span className="text-md font-semibold">{displayName}</span>
    </Link>
  );
}

function SiteSwitcher() {
  const { currentSite } = useAuth();
  const [sites, setSites] = React.useState<SiteModel[]>([]);

  React.useEffect(() => {
    void siteService.getSites().then(setSites).catch(console.error);
  }, []);

  const handleSiteSwitch = (site: SiteModel) => {
    // 목킹: 실제 전환 기능은 바인딩하지 않음
    console.log('Switching to site:', site.name);
    window.alert(`${site.name} 사이트로 전환 기능을 목킹했습니다.`);
  };

  if (!currentSite) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2 px-2 hover:bg-accent/50 h-9">
          <span className="max-w-[120px] truncate text-sm font-medium">{currentSite.name}</span>
          <LuChevronsUpDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">내 사이트 목록</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[200px]">
          {sites.map((site) => (
            <DropdownMenuItem 
              key={site.id} 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => handleSiteSwitch(site)}
            >
              <span className="truncate">{site.name}</span>
              {currentSite.id === site.id && <LuCheck className="h-4 w-4 text-primary" />}
            </DropdownMenuItem>
          ))}
        </ScrollArea>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/sign-in/sites" className="w-full cursor-pointer text-primary">
            모든 사이트 보기
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function isRoute(item: Paths): item is Extract<Paths, { title: string; href: string }> {
  return 'title' in item && 'href' in item;
}

function PageLink({
  item,
  prefix = '',
  level = 0,
  closeOnClick = false
}: {
  item: Paths;
  prefix?: string;
  level?: number;
  closeOnClick?: boolean;
}) {
  if (!isRoute(item)) return <Separator className="my-2" />;

  const href = `${prefix}${item.href}`;
  const content = item.noLink ? (
    <div className="text-primary font-bold sm:text-sm">{item.title}</div>
  ) : (
    <NavLink
      to={href}
      className={({ isActive }) => cn('text-muted-foreground hover:text-foreground text-sm', isActive && 'text-primary font-semibold')}
    >
      {item.title}
    </NavLink>
  );

  return (
    <div className="flex flex-col gap-2" style={{ paddingLeft: level ? 12 : 0 }}>
      {closeOnClick && !item.noLink ? <SheetClose asChild>{content}</SheetClose> : content}
      {item.items?.map((child) => (
        <PageLink
          key={isRoute(child) ? `${href}${child.href}` : `${href}-spacer`}
          item={child}
          prefix={href}
          level={level + 1}
          closeOnClick={closeOnClick}
        />
      ))}
    </div>
  );
}

function PageMenu({ closeOnClick = false }: { closeOnClick?: boolean }) {
  return (
    <div className="flex flex-col gap-3.5 pb-6">
      {Routes.map((item, index) => (
        <div key={isRoute(item) ? `${item.title}-${index}` : `spacer-${index}`}>
          {isRoute(item) && item.heading && <div className="mb-4 text-sm font-bold">{item.heading}</div>}
          <PageLink item={item} closeOnClick={closeOnClick} />
        </div>
      ))}
    </div>
  );
}

function ProfileMenu() {
  const { userInfo, signOut } = useAuth();
  if (!userInfo) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={buttonVariants({ variant: 'outline', size: 'icon' })} aria-label="Open user profile menu">
        <LuUser className="h-[1.1rem] w-[1.1rem]" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Account Information</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="px-2 py-1.5 text-sm">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-medium">Username:</span>
              <span className="font-mono text-xs">{userInfo.username}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-medium">ID:</span>
              <span className="font-mono text-xs">{userInfo.sub}</span>
            </div>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => void signOut()}>
          <LuLogOut />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Navbar() {
  const { isAuthenticated, currentSite } = useAuth();

  return (
    <nav className="bg-opacity-5 sticky top-0 z-50 mx-auto flex h-16 w-full items-center justify-between border-b p-1 px-2 backdrop-blur-xl backdrop-filter sm:p-3 md:gap-2 md:px-4">
      <div className="flex items-center gap-5">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="flex cursor-pointer md:hidden">
              <LuAlignLeft className="size-6!" />
            </Button>
          </SheetTrigger>
          <SheetContent className="flex h-full flex-col gap-0 px-0" side="left">
            <DialogTitle className="sr-only">Menu</DialogTitle>
            <SheetHeader>
              <SheetClose asChild>
                <Logo />
              </SheetClose>
            </SheetHeader>
            <ScrollArea className="flex h-full flex-col overflow-y-auto">
              <div className="mx-0 mt-3 flex flex-col gap-2.5 px-5">
                <Separator className="my-2" />
                <PageMenu closeOnClick />
              </div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
        <div className="hidden md:flex">
          <Logo />
        </div>
        
        {isAuthenticated && <SiteSwitcher />}

        {currentSite && (
          <a
            className="text-muted-foreground hover:text-foreground hidden text-sm font-medium md:block border-l pl-5 ml-2"
            href={`https://${currentSite.domainName}`}
            target="_blank"
            rel="noreferrer"
          >
            사이트 바로가기
          </a>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isAuthenticated ? (
          <ProfileMenu />
        ) : (
          <Link to="/sign-in" className={buttonVariants({ variant: 'outline', size: 'icon' })} aria-label="Sign in">
            <LuLogIn className="h-[1.1rem] w-[1.1rem]" />
          </Link>
        )}
        <ThemeToggle />
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="text-foreground flex h-16 w-full flex-wrap items-center justify-center gap-4 border-t px-2 py-3 text-sm sm:justify-between sm:gap-0 sm:px-4 sm:py-0 lg:px-8">
      <p>
        &copy; {new Date().getFullYear()}{' '}
        <a title={Settings.name} className="font-semibold" href={Settings.link}>
          {Settings.name}
        </a>
        .
      </p>
    </footer>
  );
}

function CmsBreadcrumb() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/">Home</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {segments.map((segment, index) => {
          const href = `/${segments.slice(0, index + 1).join('/')}`;
          const isLast = index === segments.length - 1;
          return (
            <span key={href} className="contents">
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{segment}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link to={href}>{segment}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </span>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function RootLayout() {
  return (
    <>
      <Navbar />
      <main className="h-auto px-5 sm:px-8">
        <Outlet />
      </main>
      <Footer />
      <SpinnerOverlay />
    </>
  );
}

export function CmsLayout() {
  return (
    <div className="flex items-start gap-10 pt-10">
      <aside className="sticky top-26 hidden h-screen min-w-57.5 flex-1 flex-col overflow-y-auto md:flex" aria-label="Page navigation">
        <ScrollArea>
          <PageMenu />
        </ScrollArea>
      </aside>
      <div className="min-w-0 flex-1 md:flex-6">
        <section className="flex-3">
          <div className="pb-5">
            <CmsBreadcrumb />
          </div>
          <Outlet />
        </section>
      </div>
    </div>
  );
}
