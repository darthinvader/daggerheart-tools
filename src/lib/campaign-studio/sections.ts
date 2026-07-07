import type { LucideIcon } from 'lucide-react';
import {
  Beaker,
  BookOpen,
  Building2,
  CalendarDays,
  ChefHat,
  Lightbulb,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  Scroll,
  Sparkles,
  Store,
  Target,
  User,
  Users,
} from 'lucide-react';

import type { Campaign } from '@/lib/schemas/campaign';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

export type CampaignStudioGroupId = 'frame' | 'chronicle' | 'party' | 'modules';

export interface CampaignStudioSectionDef {
  id: TabValue;
  label: string;
  summary: string;
  group: CampaignStudioGroupId;
  icon: LucideIcon;
  iconTone: string;
  isVisible?: (campaign: Campaign) => boolean;
  getCount?: (campaign: Campaign) => number;
}

export const CAMPAIGN_STUDIO_GROUP_LABELS: Record<
  CampaignStudioGroupId,
  string
> = {
  frame: 'Campaign frame',
  chronicle: 'Chronicle',
  party: 'Party & prep',
  modules: 'Modules',
};

export const CAMPAIGN_STUDIO_SECTIONS: CampaignStudioSectionDef[] = [
  {
    id: 'overview',
    label: 'Overview',
    summary: 'Pitch, tone, themes, and touchstones',
    group: 'frame',
    icon: MapIcon,
    iconTone: 'text-sky-500',
  },
  {
    id: 'world',
    label: 'World',
    summary: 'Lore, distinctions, principles, and guidance',
    group: 'frame',
    icon: BookOpen,
    iconTone: 'text-emerald-500',
  },
  {
    id: 'mechanics',
    label: 'Mechanics',
    summary: 'House rules and custom moves',
    group: 'frame',
    icon: Sparkles,
    iconTone: 'text-violet-500',
  },
  {
    id: 'session-zero',
    label: 'Session 0',
    summary: 'Safety tools and frame questions',
    group: 'frame',
    icon: MessageSquare,
    iconTone: 'text-cyan-500',
  },
  {
    id: 'sessions',
    label: 'Sessions',
    summary: 'Notes, prep, and session history',
    group: 'chronicle',
    icon: Scroll,
    iconTone: 'text-amber-500',
    getCount: c => (c.sessions ?? []).length,
  },
  {
    id: 'characters',
    label: 'NPCs',
    summary: 'Non-player characters and features',
    group: 'chronicle',
    icon: User,
    iconTone: 'text-blue-500',
    getCount: c => (c.npcs ?? []).length,
  },
  {
    id: 'locations',
    label: 'Locations',
    summary: 'Places, points of interest, and scenes',
    group: 'chronicle',
    icon: MapPin,
    iconTone: 'text-rose-500',
    getCount: c => (c.locations ?? []).length,
  },
  {
    id: 'quests',
    label: 'Quests',
    summary: 'Objectives, threads, and story arcs',
    group: 'chronicle',
    icon: Target,
    iconTone: 'text-orange-500',
    getCount: c => (c.quests ?? []).length,
  },
  {
    id: 'organizations',
    label: 'Organizations',
    summary: 'Factions, guilds, and power structures',
    group: 'chronicle',
    icon: Building2,
    iconTone: 'text-indigo-500',
    getCount: c => (c.organizations ?? []).length,
  },
  {
    id: 'players',
    label: 'Players',
    summary: 'Roster, invites, and party inventory',
    group: 'party',
    icon: Users,
    iconTone: 'text-green-500',
    getCount: c => (c.players ?? []).length,
  },
  {
    id: 'gm-tools',
    label: 'GM tools',
    summary: 'Dice, clocks, generators, and quick refs',
    group: 'party',
    icon: Lightbulb,
    iconTone: 'text-yellow-500',
  },
  {
    id: 'homebrew',
    label: 'Homebrew',
    summary: 'Custom adversaries and content',
    group: 'party',
    icon: Beaker,
    iconTone: 'text-purple-500',
  },
  {
    id: 'beast-feast',
    label: 'Beast Feast',
    summary: 'Cooking mechanics and ingredients',
    group: 'modules',
    icon: ChefHat,
    iconTone: 'text-orange-500',
    isVisible: c => Boolean(c.beastFeastEnabled),
  },
  {
    id: 'calendar',
    label: 'Calendar',
    summary: 'In-world dates and events',
    group: 'modules',
    icon: CalendarDays,
    iconTone: 'text-teal-500',
    isVisible: c => Boolean(c.calendarEnabled),
  },
  {
    id: 'shop',
    label: 'Shop',
    summary: 'Party shop settings and pricing',
    group: 'modules',
    icon: Store,
    iconTone: 'text-amber-500',
    isVisible: c => Boolean(c.shopEnabled),
  },
];

export function getVisibleCampaignStudioSections(campaign: Campaign) {
  return CAMPAIGN_STUDIO_SECTIONS.filter(
    section => section.isVisible?.(campaign) ?? true
  );
}

export function getCampaignStudioSectionsByGroup(campaign: Campaign) {
  const visible = getVisibleCampaignStudioSections(campaign);
  const groups = new Map<CampaignStudioGroupId, CampaignStudioSectionDef[]>();

  for (const section of visible) {
    const bucket = groups.get(section.group) ?? [];
    bucket.push(section);
    groups.set(section.group, bucket);
  }

  return (Object.keys(CAMPAIGN_STUDIO_GROUP_LABELS) as CampaignStudioGroupId[])
    .map(group => ({
      group,
      label: CAMPAIGN_STUDIO_GROUP_LABELS[group],
      sections: groups.get(group) ?? [],
    }))
    .filter(entry => entry.sections.length > 0);
}

export function getCampaignStudioSection(id: TabValue) {
  return CAMPAIGN_STUDIO_SECTIONS.find(section => section.id === id);
}
