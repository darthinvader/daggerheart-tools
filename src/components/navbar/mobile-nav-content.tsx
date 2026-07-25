import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import {
  Beaker,
  BookOpen,
  ChevronDown,
  Crown,
  type LucideIcon,
  Scroll,
  Users,
} from 'lucide-react';
import * as React from 'react';

import { useCreateCharacterMutation } from '@/features/characters/use-characters-query';
import { cn } from '@/lib/utils';

import { MobileNavPreferences } from './mobile-nav-preferences';
import type { NavLink } from './nav-links';

const sectionIcons: Record<string, LucideIcon> = {
  '/character': Users,
  '/references': BookOpen,
  '/rules': Scroll,
  '/gm': Crown,
  '/homebrew': Beaker,
};

interface MobileNavContentProps {
  links: NavLink[];
  onLinkClick: () => void;
}

function isChildActive(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function isSectionActive(pathname: string, link: NavLink): boolean {
  if (link.children) {
    return link.children.some(child => isChildActive(pathname, child.to));
  }
  return isChildActive(pathname, link.to);
}

export function MobileNavContent({
  links,
  onLinkClick,
}: MobileNavContentProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const createMutation = useCreateCharacterMutation();
  const [openItems, setOpenItems] = React.useState<Set<string>>(() => {
    const active = links.find(link => isSectionActive(location.pathname, link));
    return active ? new Set([active.to]) : new Set();
  });

  const handleCreateCharacter = async () => {
    try {
      const data = await createMutation.mutateAsync(undefined);
      onLinkClick();
      await navigate({
        to: '/character/$characterId',
        params: { characterId: data.id },
        search: { tab: 'combat' },
      });
    } catch {
      // Error handled by mutation
    }
  };

  const toggleItem = (to: string) => {
    setOpenItems(prev => {
      const next = new Set(prev);
      if (next.has(to)) next.delete(to);
      else next.add(to);
      return next;
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {links.map(link => {
          const SectionIcon = sectionIcons[link.to];
          const sectionActive = isSectionActive(location.pathname, link);

          if (link.children) {
            const isOpen = openItems.has(link.to);

            return (
              <div
                key={link.to}
                className={cn(
                  'overflow-hidden rounded-xl border transition-colors',
                  sectionActive
                    ? 'border-primary/30 bg-accent/30'
                    : 'border-transparent'
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(link.to)}
                  className="flex w-full items-center gap-3 px-3 py-3 text-left"
                >
                  {SectionIcon ? (
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-lg',
                        sectionActive
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      <SectionIcon className="size-4" aria-hidden />
                    </span>
                  ) : null}
                  <span className="flex-1 text-sm font-semibold">
                    {link.label}
                  </span>
                  <ChevronDown
                    className={cn(
                      'text-muted-foreground size-4 shrink-0 transition-transform',
                      isOpen && 'rotate-180'
                    )}
                    aria-hidden
                  />
                </button>

                {isOpen ? (
                  <div className="space-y-0.5 px-2 pb-2">
                    {link.children.map(child => {
                      if (child.isCreateCharacter) {
                        return (
                          <button
                            key={child.to}
                            type="button"
                            onClick={handleCreateCharacter}
                            disabled={createMutation.isPending}
                            className={cn(
                              'hover:bg-accent flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors',
                              createMutation.isPending && 'opacity-50'
                            )}
                          >
                            {child.icon}
                            <span>
                              {createMutation.isPending
                                ? 'Creating...'
                                : child.label}
                            </span>
                          </button>
                        );
                      }

                      const isActive = isChildActive(
                        location.pathname,
                        child.to
                      );

                      return (
                        <Link
                          key={child.to}
                          to={child.to}
                          search={child.search}
                          onClick={onLinkClick}
                          className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                            isActive
                              ? 'bg-primary text-primary-foreground font-medium'
                              : 'hover:bg-accent text-foreground'
                          )}
                        >
                          {child.icon}
                          <span>{child.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          }

          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={onLinkClick}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors',
                sectionActive
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent'
              )}
            >
              {SectionIcon ? (
                <SectionIcon className="size-4 shrink-0" aria-hidden />
              ) : null}
              {link.label}
            </Link>
          );
        })}
      </nav>

      <MobileNavPreferences />
    </div>
  );
}
