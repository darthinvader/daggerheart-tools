import { Link, useRouterState } from '@tanstack/react-router';
import { Crown, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import type { GmPageTone } from '@/components/gm/gm-page-shell';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import {
  getActiveGmNavItem,
  getGmNavItemsByGroup,
  GM_NAV_GROUP_LABELS,
  type GmNavItem,
} from '@/lib/gm-workspace/nav';
import { cn } from '@/lib/utils';

const TONE_ACTIVE: Record<GmPageTone, string> = {
  amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/25',
  blue: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 ring-blue-500/25',
  emerald:
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-500/25',
  violet:
    'bg-violet-500/10 text-violet-700 dark:text-violet-300 ring-violet-500/25',
  rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-rose-500/25',
  orange:
    'bg-orange-500/10 text-orange-700 dark:text-orange-300 ring-orange-500/25',
  pink: 'bg-pink-500/10 text-pink-700 dark:text-pink-300 ring-pink-500/25',
};

function GmNavLink({
  item,
  isActive,
  onNavigate,
  compact = false,
}: {
  item: GmNavItem;
  isActive: boolean;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  const Icon = item.icon;

  return (
    <Link
      to={item.href}
      onClick={onNavigate}
      className={cn(
        'group/gm-nav hover:bg-muted/60 flex w-full touch-manipulation items-center gap-2.5 border-b text-left transition-colors',
        compact ? 'min-h-12 px-4 py-3' : 'min-h-11 px-3 py-2',
        isActive && 'bg-primary/5 border-l-primary border-l-2'
      )}
    >
      <div
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
          isActive
            ? TONE_ACTIVE[item.tone]
            : 'bg-background text-muted-foreground ring-border/50'
        )}
      >
        <Icon className="size-4" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <span className={cn('text-sm font-medium', isActive && 'text-primary')}>
          {item.label}
        </span>
        {!compact ? (
          <span
            className={cn(
              'text-muted-foreground mt-0.5 line-clamp-2 block text-[11px] leading-snug',
              !isActive && 'hidden xl:group-hover/gm-nav:block'
            )}
          >
            {item.summary}
          </span>
        ) : null}
      </div>
    </Link>
  );
}

function GmSidebarNav({
  pathname,
  onNavigate,
  compact = false,
}: {
  pathname: string;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  const groups = getGmNavItemsByGroup();
  const active = getActiveGmNavItem(pathname);

  return (
    <nav className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
      {(Object.keys(groups) as Array<keyof typeof groups>).map(groupId => {
        const items = groups[groupId];
        if (items.length === 0) return null;
        return (
          <div key={groupId}>
            <p className="text-muted-foreground px-3 pt-3 pb-1 text-[10px] font-semibold tracking-wider uppercase">
              {GM_NAV_GROUP_LABELS[groupId]}
            </p>
            {items.map(item => (
              <GmNavLink
                key={item.id}
                item={item}
                isActive={
                  active?.id === item.id ||
                  (item.id === 'campaigns' &&
                    /^\/gm\/campaigns\/[^/]+/.test(pathname))
                }
                onNavigate={onNavigate}
                compact={compact}
              />
            ))}
          </div>
        );
      })}
    </nav>
  );
}

export function GmWorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const active = getActiveGmNavItem(pathname);

  return (
    <div className="gm-workspace flex min-h-0 w-full flex-1 overflow-hidden">
      {!collapsed ? (
        <aside className="gm-workspace-sidebar border-border/60 bg-muted/15 hidden h-full min-h-0 w-56 shrink-0 flex-col overflow-hidden border-r lg:flex xl:w-60">
          <div className="border-border/60 flex items-center gap-2 border-b px-3 py-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Crown className="size-4" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">GM Workspace</p>
              <p className="text-muted-foreground truncate text-[11px]">
                {active?.label ?? 'Tools'}
              </p>
            </div>
            <SmartTooltip content="Collapse sidebar">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose className="size-4" />
              </Button>
            </SmartTooltip>
          </div>
          <GmSidebarNav pathname={pathname} />
        </aside>
      ) : (
        <aside className="gm-workspace-sidebar gm-workspace-sidebar--collapsed border-border/60 bg-muted/15 hidden h-full w-12 shrink-0 flex-col items-center border-r py-2 lg:flex">
          <SmartTooltip content="Expand sidebar">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="size-4" />
            </Button>
          </SmartTooltip>
        </aside>
      )}

      <div className="gm-workspace-main flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="border-border/60 bg-muted/10 flex h-11 shrink-0 items-center gap-2 border-b px-3 lg:hidden">
          <Drawer>
            <DrawerTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Open GM navigation"
              >
                <Menu className="size-4" />
              </Button>
            </DrawerTrigger>
            <DrawerContent className="max-h-[85vh]">
              <DrawerHeader className="text-left">
                <DrawerTitle>GM Workspace</DrawerTitle>
              </DrawerHeader>
              <GmSidebarNav
                pathname={pathname}
                compact
                onNavigate={() => {
                  document
                    .querySelector<HTMLButtonElement>(
                      '[data-vaul-drawer-close]'
                    )
                    ?.click();
                }}
              />
              <div className="p-4 pt-0">
                <DrawerClose asChild>
                  <Button variant="outline" className="w-full">
                    Close
                  </Button>
                </DrawerClose>
              </div>
            </DrawerContent>
          </Drawer>
          <span className="text-sm font-medium">{active?.label ?? 'GM'}</span>
        </div>

        <div className="gm-workspace-content flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
