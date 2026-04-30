import { Navigations } from '@/settings/navigation';
import { ThemeToggle } from '@/src/shared/components/theme-toggle';
import { LuArrowUpRight } from 'react-icons/lu';

import { TokenPayload } from '@/types/auth';
import { SiteModel } from '@/types/models';
import { SheetClose } from '@/components/ui/sheet';
import Anchor from '@/components/anchor';
import { Logo } from '@/components/navigation/logo';
import { ProfileButton } from '@/components/navigation/profile-button';
import Search from '@/components/navigation/search';
import { SignInButton } from '@/components/navigation/sign-in-button';
import { SheetLeft } from '@/components/sidebar';

interface NavbarProps {
  isAuthenticated: boolean;
  userInfo: TokenPayload | null;
  site: SiteModel | null;
}

export function Navbar({ isAuthenticated, userInfo, site }: NavbarProps) {
  return (
    <nav className="bg-opacity-5 sticky top-0 z-50 mx-auto flex h-16 w-full items-center justify-between border-b p-1 px-2 backdrop-blur-xl backdrop-filter sm:p-3 md:gap-2 md:px-4">
      <div className="flex items-center gap-5">
        <SheetLeft site={site} />
        <div className="flex items-center gap-6">
          <div className="hidden md:flex">
            <Logo />
          </div>
          <div className="text-muted-foreground hidden items-center gap-5 text-sm font-medium md:flex">
            <NavMenu site={site} />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Search isAuthenticated={isAuthenticated} />
        <div className="flex gap-2 sm:ml-0">
          {isAuthenticated ? <ProfileButton userInfo={userInfo} /> : <SignInButton />}
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}

interface NavMenuProps {
  isSheet?: boolean;
  site: SiteModel | null;
}

export function NavMenu({ isSheet = false, site }: NavMenuProps) {
  const navigations =
    site === null
      ? Navigations
      : [
          {
            title: '사이트 바로가기',
            href: `https://${site.domainName}`,
            external: true
          }
        ];
  return (
    <>
      {navigations.map((item) => {
        const Comp = (
          <Anchor
            key={item.title + item.href}
            absolute
            activeClassName="font-bold text-primary"
            className="flex items-center gap-1 text-sm"
            to={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
          >
            {item.title} {item.external && <LuArrowUpRight className="h-3 w-3 align-super" strokeWidth={3} />}
          </Anchor>
        );
        return isSheet ? (
          <SheetClose key={item.title + item.href} asChild>
            {Comp}
          </SheetClose>
        ) : (
          Comp
        );
      })}
    </>
  );
}
