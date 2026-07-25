import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { LogIn, Menu } from 'lucide-react';
import * as React from 'react';

import { UserMenu } from '@/components/auth';
import { LogoIcon } from '@/components/logo';
import { useAuth } from '@/components/providers';
import { AccentThemeSelector } from '@/components/ui/accent-theme-selector';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useCreateCharacterMutation } from '@/features/characters/use-characters-query';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { GlobalSearch } from './global-search';
import { MobileNavContent } from './mobile-nav-content';
import { defaultNavLinks, type NavLink } from './nav-links';

export type { NavLink };

interface NavbarProps {
  links?: NavLink[];
  brandName?: string;
  brandShortName?: string;
}

export function Navbar({
  links = defaultNavLinks,
  brandName = 'Daggerheart Tools',
  brandShortName = 'DH',
}: NavbarProps) {
  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <MobileNavbar
        links={links}
        brandName={brandName}
        brandShortName={brandShortName}
      />
    );
  }

  return (
    <DesktopNavbar
      links={links}
      brandName={brandName}
      brandShortName={brandShortName}
    />
  );
}

interface NavbarInternalProps {
  links: NavLink[];
  brandName: string;
  brandShortName: string;
}

function DesktopNavbar({ links }: NavbarInternalProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const createMutation = useCreateCharacterMutation();

  const handleCreateCharacter = async () => {
    try {
      const data = await createMutation.mutateAsync(undefined);
      await navigate({
        to: '/character/$characterId',
        params: { characterId: data.id },
        search: { tab: 'combat' },
      });
    } catch {
      // Error handled by mutation
    }
  };

  return (
    <header className="bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
      <nav className="flex h-14 w-full min-w-0 items-center gap-1.5 px-3 md:gap-2 md:px-4 xl:px-6">
        <Link to="/" className="flex shrink-0 items-center" aria-label="Home">
          <LogoIcon size={40} />
        </Link>

        <NavigationMenu
          viewport={false}
          className="max-w-none min-w-0 flex-1 justify-start"
        >
          <NavigationMenuList className="justify-start gap-0">
            {links.map(link =>
              link.children ? (
                <NavigationMenuItem key={link.to} className="shrink-0">
                  <NavigationMenuTrigger className="px-2 text-sm md:px-2.5 xl:px-3">
                    {link.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-48 gap-1 p-2">
                      {link.children.map(child =>
                        child.isCreateCharacter ? (
                          <li key={child.to}>
                            <button
                              onClick={handleCreateCharacter}
                              disabled={createMutation.isPending}
                              className={cn(
                                'hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-md p-2 text-left text-sm transition-colors',
                                createMutation.isPending && 'opacity-50'
                              )}
                            >
                              {child.icon}
                              {createMutation.isPending
                                ? 'Creating...'
                                : child.label}
                            </button>
                          </li>
                        ) : (
                          <li key={child.to}>
                            <NavigationMenuLink asChild>
                              <Link
                                to={child.to}
                                search={child.search}
                                className={cn(
                                  'hover:bg-accent hover:text-accent-foreground flex items-center gap-2 rounded-md p-2 text-sm transition-colors',
                                  location.pathname === child.to ||
                                    location.pathname.startsWith(`${child.to}/`)
                                    ? 'bg-accent'
                                    : ''
                                )}
                              >
                                {child.icon}
                                {child.label}
                              </Link>
                            </NavigationMenuLink>
                          </li>
                        )
                      )}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ) : (
                <NavigationMenuItem key={link.to} className="shrink-0">
                  <NavigationMenuLink asChild>
                    <Link
                      to={link.to}
                      className={navigationMenuTriggerStyle({
                        className: 'px-2 text-sm md:px-2.5 xl:px-3',
                      })}
                      data-active={
                        location.pathname === link.to ||
                        location.pathname.startsWith(`${link.to}/`)
                      }
                    >
                      {link.label}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )
            )}
          </NavigationMenuList>
        </NavigationMenu>

        <GlobalSearch />

        <div className="flex shrink-0 items-center gap-0.5 md:gap-1">
          <AccentThemeSelector />
          <ThemeToggle />
          <AuthNavItems />
        </div>
      </nav>
    </header>
  );
}

function AuthNavItems({ compact = false }: { compact?: boolean }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="bg-muted size-8 animate-pulse rounded-full" />;
  }

  if (isAuthenticated) {
    return <UserMenu />;
  }

  if (compact) {
    return (
      <Button asChild variant="ghost" size="icon" aria-label="Sign in">
        <Link to="/login">
          <LogIn className="size-5" />
        </Link>
      </Button>
    );
  }

  return (
    <Button asChild variant="outline" size="sm" className="px-2 md:px-2.5">
      <Link to="/login">
        <LogIn className="size-4 xl:mr-2" />
        <span className="hidden xl:inline">Sign In</span>
      </Link>
    </Button>
  );
}

/** Phone layout: leading menu, logo, trailing search + account. */
function MobileNavbar({ links, brandName }: NavbarInternalProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
      <nav
        aria-label="Main"
        className="grid h-14 w-full grid-cols-[auto_1fr_auto] items-center gap-2 px-3"
      >
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex w-[min(20rem,88vw)] flex-col gap-0 p-0 sm:max-w-xs"
          >
            <SheetHeader className="border-b px-4 py-4 text-left">
              <SheetTitle className="flex items-center gap-2.5 text-base">
                <LogoIcon size={32} />
                <span className="truncate">{brandName}</span>
              </SheetTitle>
            </SheetHeader>
            <MobileNavContent
              links={links}
              onLinkClick={() => setOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <Link
          to="/"
          className="flex min-w-0 items-center justify-center"
          aria-label="Home"
        >
          <LogoIcon size={36} />
        </Link>

        <div className="flex items-center gap-0.5">
          <GlobalSearch />
          <AuthNavItems compact />
        </div>
      </nav>
    </header>
  );
}
