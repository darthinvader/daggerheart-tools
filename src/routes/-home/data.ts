import type { LucideIcon } from 'lucide-react';
import {
  Backpack,
  Beaker,
  BookOpen,
  Cloud,
  Crown,
  FolderOpen,
  GraduationCap,
  Scroll,
  Shield,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Swords,
  Target,
  Users,
  UsersRound,
  Zap,
} from 'lucide-react';

export type HomePersona = 'new-rpg' | 'new-dh' | 'player' | 'gm' | 'veteran';

export interface PersonaOption {
  id: HomePersona;
  label: string;
  tagline: string;
  icon: LucideIcon;
  accent: string;
  iconBg: string;
}

export interface JourneyStep {
  title: string;
  description: string;
  to: string;
  cta: string;
}

export interface DualityOutcome {
  result: string;
  beat: string;
  resource: 'hope' | 'fear';
  success: boolean;
}

export interface ToolkitLane {
  id: 'player' | 'gm' | 'creator';
  label: string;
  featured: {
    title: string;
    to: string;
    icon: LucideIcon;
  };
  links: { label: string; to: string; search?: Record<string, string> }[];
  accent: string;
  ring: string;
}

export interface ReferenceCategory {
  to: string;
  title: string;
  count: string;
  icon: LucideIcon;
}

export interface SiteFeature {
  title: string;
  body: string;
  to: string;
  icon: LucideIcon;
}

export const personaLane: Record<HomePersona, ToolkitLane['id']> = {
  'new-rpg': 'player',
  'new-dh': 'player',
  player: 'player',
  gm: 'gm',
  veteran: 'creator',
};

export const personas: PersonaOption[] = [
  {
    id: 'new-rpg',
    label: 'New to tabletop RPGs',
    tagline: 'Never rolled dice before',
    icon: GraduationCap,
    accent: 'border-emerald-500/40 ring-emerald-500/20',
    iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'new-dh',
    label: 'New to Daggerheart',
    tagline: 'Know RPGs, learning this system',
    icon: BookOpen,
    accent: 'border-indigo-500/40 ring-indigo-500/20',
    iconBg: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'player',
    label: 'Player',
    tagline: 'Building and playing a hero',
    icon: Users,
    accent: 'border-blue-500/40 ring-blue-500/20',
    iconBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  },
  {
    id: 'gm',
    label: 'Game Master',
    tagline: 'Running the table',
    icon: Crown,
    accent: 'border-amber-500/40 ring-amber-500/20',
    iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  {
    id: 'veteran',
    label: 'Power user',
    tagline: 'Homebrew, refs, deep cuts',
    icon: Zap,
    accent: 'border-violet-500/40 ring-violet-500/20',
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  },
];

export const journeys: Record<HomePersona, JourneyStep[]> = {
  'new-rpg': [
    {
      title: 'How play works',
      description:
        'A walkthrough of spotlight, action rolls, and what happens at the table.',
      to: '/rules/core-mechanics',
      cta: 'Read core mechanics',
    },
    {
      title: 'Duality Dice',
      description:
        'Two d12s on every roll — Hope and Fear decide who gains resources, even when you miss.',
      to: '/rules/core-mechanics',
      cta: 'Learn Duality Dice',
    },
    {
      title: 'Create a character',
      description:
        'The guided creator walks you through class, ancestry, community, and domain cards.',
      to: '/character/new',
      cta: 'Start creating',
    },
  ],
  'new-dh': [
    {
      title: 'Core mechanics',
      description:
        'Duality Dice, spotlight, and action rolls — the loop behind every session.',
      to: '/rules/core-mechanics',
      cta: 'Core mechanics',
    },
    {
      title: 'Character creation',
      description:
        'How classes, ancestries, communities, and domain cards fit together.',
      to: '/rules/character-creation',
      cta: 'Character creation',
    },
    {
      title: 'SRD reference',
      description:
        'Official stats, cards, gear, and adversaries — searchable while you play.',
      to: '/references',
      cta: 'Browse references',
    },
  ],
  player: [
    {
      title: 'Create a character',
      description:
        'Guided builder with auto-save. Handy on your phone mid-session.',
      to: '/character/new',
      cta: 'New character',
    },
    {
      title: 'Join a campaign',
      description:
        'Got an invite from your GM? Link your sheet in a few clicks.',
      to: '/campaigns/join',
      cta: 'Join campaign',
    },
    {
      title: 'Character dashboard',
      description:
        'Quick View for HP, stress, Hope, and domain cards at the table.',
      to: '/character',
      cta: 'My characters',
    },
  ],
  gm: [
    {
      title: 'Create a campaign',
      description:
        'Start from a frame like Witherwild or build your own setting.',
      to: '/gm/campaigns/new',
      cta: 'New campaign',
    },
    {
      title: 'Battles',
      description:
        'Adversary rosters, Fear pool, spotlight tracking, and environments.',
      to: '/gm/battles',
      cta: 'Open battles',
    },
    {
      title: 'Session scheduling',
      description:
        'Poll your group for availability — players can vote as guests.',
      to: '/gm/scheduling',
      cta: 'Scheduling',
    },
  ],
  veteran: [
    {
      title: 'Homebrew',
      description:
        'Custom adversaries, classes, domain cards — share or keep private.',
      to: '/homebrew',
      cta: 'Homebrew library',
    },
    {
      title: 'SRD browser',
      description:
        'Filter, compare, and search every official stat block and card.',
      to: '/references',
      cta: 'References',
    },
    {
      title: 'Battles',
      description:
        'Standalone tracker or campaign fights — Fear, spotlight, and SRD adversaries.',
      to: '/gm/battles',
      cta: 'Battle tracker',
    },
  ],
};

export const dualityOutcomes: DualityOutcome[] = [
  {
    result: 'Success',
    beat: 'Yes, and…',
    resource: 'hope',
    success: true,
  },
  {
    result: 'Failure',
    beat: 'No, but…',
    resource: 'hope',
    success: false,
  },
  {
    result: 'Success',
    beat: 'Yes, but…',
    resource: 'fear',
    success: true,
  },
  {
    result: 'Failure',
    beat: 'No, and…',
    resource: 'fear',
    success: false,
  },
];

export const rollSteps = [
  'Roll 2d12 + trait',
  'Compare Hope vs Fear',
  'Resolve the beat',
  'Spend Hope or Fear',
] as const;

export const toolkitLanes: ToolkitLane[] = [
  {
    id: 'player',
    label: 'Players',
    accent: 'bg-blue-500/[0.06]',
    ring: 'ring-blue-500/30',
    featured: {
      title: 'Character Builder',
      to: '/character/new',
      icon: Users,
    },
    links: [
      { label: 'My characters', to: '/character' },
      { label: 'Join campaign', to: '/campaigns/join' },
      { label: 'Rules guide', to: '/rules' },
    ],
  },
  {
    id: 'gm',
    label: 'Game Masters',
    accent: 'bg-amber-500/[0.06]',
    ring: 'ring-amber-500/30',
    featured: {
      title: 'GM command center',
      to: '/gm',
      icon: Crown,
    },
    links: [
      { label: 'New campaign', to: '/gm/campaigns/new' },
      { label: 'Battles', to: '/gm/battles' },
      { label: 'Scheduling', to: '/gm/scheduling' },
    ],
  },
  {
    id: 'creator',
    label: 'Homebrew',
    accent: 'bg-purple-500/[0.06]',
    ring: 'ring-purple-500/30',
    featured: {
      title: 'Homebrew library',
      to: '/homebrew',
      icon: Beaker,
    },
    links: [
      {
        label: 'Browse community',
        to: '/homebrew',
        search: { tab: 'community' },
      },
      { label: 'Create content', to: '/homebrew/new' },
    ],
  },
];

export const referenceCategories: ReferenceCategory[] = [
  { to: '/references/classes', title: 'Classes', count: '9', icon: Shield },
  {
    to: '/references/ancestries',
    title: 'Ancestries',
    count: '17',
    icon: UsersRound,
  },
  {
    to: '/references/domain-cards',
    title: 'Domain Cards',
    count: '189',
    icon: Sparkles,
  },
  {
    to: '/references/equipment',
    title: 'Equipment',
    count: '100+',
    icon: Swords,
  },
  {
    to: '/references/adversaries',
    title: 'Adversaries',
    count: 'GM',
    icon: ShieldAlert,
  },
  {
    to: '/references/environments',
    title: 'Environments',
    count: 'GM',
    icon: Target,
  },
  {
    to: '/references/inventory',
    title: 'Inventory',
    count: '80+',
    icon: Backpack,
  },
  { to: '/references/gm-moves', title: 'GM Moves', count: 'GM', icon: Scroll },
];

export const siteFeatures: SiteFeature[] = [
  {
    title: 'Campaign hub',
    body: 'NPCs, quests, sessions',
    to: '/gm/campaigns',
    icon: FolderOpen,
  },
  {
    title: 'Table-ready',
    body: 'Works on phones',
    to: '/character',
    icon: Smartphone,
  },
  {
    title: 'Optional sign-in',
    body: 'Sync when you want',
    to: '/login',
    icon: Cloud,
  },
];

export const heroNotes = [
  'Phone-friendly at the table',
  'No account to try',
  'Full SRD built in',
] as const;
