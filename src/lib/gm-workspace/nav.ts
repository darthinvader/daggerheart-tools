import {
  CalendarCheck,
  FolderOpen,
  FolderPlus,
  LayoutDashboard,
  type LucideIcon,
  Music,
  Swords,
  Wrench,
} from 'lucide-react';

import type { GmPageTone } from '@/components/gm/gm-page-shell';

export type GmNavGroupId = 'hub' | 'campaigns' | 'table' | 'combat' | 'session';

export type GmNavItem = {
  id: string;
  label: string;
  summary: string;
  href: string;
  icon: LucideIcon;
  tone: GmPageTone;
  group: GmNavGroupId;
  /** Match pathname prefix or exact path */
  match: (pathname: string) => boolean;
};

export const GM_NAV_GROUP_LABELS: Record<GmNavGroupId, string> = {
  hub: 'Command center',
  campaigns: 'Campaigns',
  table: 'At the table',
  combat: 'Combat',
  session: 'Session prep',
};

const exact =
  (path: string) =>
  (pathname: string): boolean =>
    pathname === path;

const prefix =
  (path: string) =>
  (pathname: string): boolean =>
    pathname === path || pathname.startsWith(`${path}/`);

const GM_NAV_ITEMS: GmNavItem[] = [
  {
    id: 'dashboard',
    label: 'Command center',
    summary: 'Resume play and live battle status',
    href: '/gm',
    icon: LayoutDashboard,
    tone: 'amber',
    group: 'hub',
    match: exact('/gm'),
  },
  {
    id: 'campaigns',
    label: 'My campaigns',
    summary: 'Browse, search, and open studios',
    href: '/gm/campaigns',
    icon: FolderOpen,
    tone: 'blue',
    group: 'campaigns',
    match: pathname =>
      pathname === '/gm/campaigns' || /^\/gm\/campaigns\/[^/]+$/.test(pathname),
  },
  {
    id: 'new-campaign',
    label: 'New campaign',
    summary: 'Start from a frame template',
    href: '/gm/campaigns/new',
    icon: FolderPlus,
    tone: 'emerald',
    group: 'campaigns',
    match: exact('/gm/campaigns/new'),
  },
  {
    id: 'table-tools',
    label: 'Table tools',
    summary: 'Dice, timers, generators, reference',
    href: '/gm/table-tools',
    icon: Wrench,
    tone: 'violet',
    group: 'table',
    match: exact('/gm/table-tools'),
  },
  {
    id: 'battles',
    label: 'Battles',
    summary: 'Combat tracker, rosters, and saved fights',
    href: '/gm/battles',
    icon: Swords,
    tone: 'rose',
    group: 'combat',
    match: pathname =>
      pathname.startsWith('/gm/battles') ||
      pathname.startsWith('/gm/battle-tracker') ||
      pathname.startsWith('/gm/saved-encounters') ||
      /^\/gm\/campaigns\/[^/]+\/battle$/.test(pathname),
  },
  {
    id: 'scheduling',
    label: 'Scheduling',
    summary: 'Availability polls and voting',
    href: '/gm/scheduling',
    icon: CalendarCheck,
    tone: 'violet',
    group: 'session',
    match: prefix('/gm/scheduling'),
  },
  {
    id: 'soundboard',
    label: 'Soundboard',
    summary: 'Ambient audio and SFX links',
    href: '/gm/soundboard',
    icon: Music,
    tone: 'pink',
    group: 'session',
    match: prefix('/gm/soundboard'),
  },
];

export function getGmNavItemsByGroup(): Record<GmNavGroupId, GmNavItem[]> {
  const groups = Object.keys(GM_NAV_GROUP_LABELS) as GmNavGroupId[];
  return groups.reduce(
    (acc, groupId) => {
      acc[groupId] = GM_NAV_ITEMS.filter(item => item.group === groupId);
      return acc;
    },
    {} as Record<GmNavGroupId, GmNavItem[]>
  );
}

export function getActiveGmNavItem(pathname: string): GmNavItem | undefined {
  const matches = GM_NAV_ITEMS.filter(item => item.match(pathname));
  if (matches.length === 0) return undefined;

  return [...matches].sort((a, b) => {
    if (a.href === pathname && b.href !== pathname) return -1;
    if (b.href === pathname && a.href !== pathname) return 1;
    return b.href.length - a.href.length;
  })[0];
}

/** Standalone battle play — full viewport, no workspace sidebar. */
export function isGmImmersiveBattlePath(
  pathname: string,
  search: Record<string, unknown>
): boolean {
  if (pathname !== '/gm/battles' && !pathname.startsWith('/gm/battles/')) {
    return false;
  }
  const battleId = search.battleId;
  return typeof battleId === 'string' && battleId.length > 0;
}

/** Campaign studio routes manage their own chrome — skip workspace shell. */
export function isGmCampaignStudioPath(pathname: string): boolean {
  if (pathname === '/gm/campaigns/new') return false;
  return (
    /^\/gm\/campaigns\/[^/]+$/.test(pathname) ||
    /^\/gm\/campaigns\/[^/]+\/battle$/.test(pathname)
  );
}

/** Routes that use the full-viewport GM workspace shell. */
export function isGmWorkspacePath(pathname: string): boolean {
  return pathname.startsWith('/gm') && !isGmCampaignStudioPath(pathname);
}
