// Adversaries reference page — Browser pattern

import { createFileRoute } from '@tanstack/react-router';
import {
  Bug,
  Crown,
  Feather,
  Flame,
  Glasses,
  type LucideIcon,
  Puzzle,
  Shield,
  Skull,
  Sparkles,
  Speech,
  Star,
  Sword,
  Target,
  Zap,
} from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

import { roleColors } from '@/components/homebrew/homebrew-list-config';
import {
  CompactListItem,
  ReferencePage,
  type ReferencePageConfig,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import { Badge } from '@/components/ui/badge';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { TIERS } from '@/lib/constants';
import { ADVERSARIES } from '@/lib/data/adversaries';
import { Brain, Compass, DynamicIcon, getIcon, Swords } from '@/lib/icons';
import type { Adversary } from '@/lib/schemas/adversaries';
import { tierColors } from '@/lib/utils/tier-colors';

export const Route = createFileRoute('/references/adversaries')({
  component: AdversariesReferencePage,
  validateSearch: search =>
    z
      .object({
        q: z.string().optional().catch(undefined),
        sort: z.enum(['name', 'tier', 'role']).optional().catch(undefined),
        dir: z.enum(['asc', 'desc']).optional().catch(undefined),
        f: z.string().optional().catch(undefined),
      })
      .parse(search),
  pendingComponent: () => (
    <div className="text-muted-foreground p-8 text-center">
      Loading adversaries...
    </div>
  ),
  errorComponent: ({ error }) => <RouteErrorFallback error={error} />,
});

type AdversaryItem = (typeof ADVERSARIES)[number];

const AdversaryRoleIcons: Record<string, LucideIcon> = {
  Bruiser: Flame,
  Horde: Bug,
  Leader: Crown,
  Minion: Feather,
  Ranged: Target,
  Skulk: Glasses,
  Social: Speech,
  Solo: Sword,
  Standard: Shield,
  Support: Sparkles,
  default: Puzzle,
} as const;

const AdversaryTierIcons: Record<string, LucideIcon> = {
  '1': Star,
  '2': Flame,
  '3': Zap,
  '4': Skull,
} as const;

const defaultBadgeColor = 'bg-muted/50 text-foreground border-border';

const roleDescriptions: Record<string, string> = {
  Bruiser: 'Tough adversaries that deliver powerful attacks.',
  Horde: 'Groups of identical creatures acting together as a single unit.',
  Leader: 'Command and summon other adversaries.',
  Minion: 'Easily dispatched but dangerous in numbers.',
  Ranged:
    'Fragile in close encounters but can attack from a distance for high damage.',
  Skulk: 'Maneuver and exploit opportunities to ambush opponents.',
  Social:
    'Present challenges to overcome through conversation rather than combat.',
  Solo: 'Formidable challenge to a whole party, with or without support.',
  Standard:
    'Rank-and-file adversaries representative of their fictional group.',
  Support: 'Enhance allies and disrupt opponents.',
};

function getRoleDescription(role: Adversary['role']) {
  return roleDescriptions[role] ?? 'Adversary role.';
}

function RoleIcon({
  role,
  className = 'size-3 mr-1',
}: {
  role: string;
  className?: string;
}) {
  const icon = getIcon(AdversaryRoleIcons, role, 'default');
  return <DynamicIcon icon={icon} className={className} />;
}

function TierIcon({
  tier,
  className = 'size-3 mr-1',
}: {
  tier: string;
  className?: string;
}) {
  const icon = getIcon(AdversaryTierIcons, tier);
  return <DynamicIcon icon={icon} className={className} />;
}

// ─── Helpers ───

function formatThresholds(thresholds: Adversary['thresholds']) {
  if (typeof thresholds === 'string') return thresholds;
  const major = thresholds.major ?? '—';
  const severe = thresholds.severe ?? '—';
  const massive =
    typeof thresholds.massive === 'number'
      ? thresholds.massive
      : typeof thresholds.severe === 'number'
        ? thresholds.severe * 2
        : '—';
  return `${major}/${severe}/${massive}`;
}

function formatExperience(exp: Adversary['experiences'][number]) {
  if (typeof exp === 'string') return exp;
  const bonus = exp.bonus >= 0 ? `+${exp.bonus}` : `${exp.bonus}`;
  const description = exp.description ? ` — ${exp.description}` : '';
  return `${exp.name} ${bonus}${description}`;
}

function formatFeature(feature: Adversary['features'][number]) {
  if (typeof feature === 'string') return feature;
  const type = feature.type ? `${feature.type}: ` : '';
  return `${feature.name} — ${type}${feature.description}`;
}

function getAdversarySearchText(adversary: AdversaryItem) {
  const experiences = adversary.experiences
    .map(exp => formatExperience(exp).toLowerCase())
    .join(' ');
  const features = adversary.features
    .map(feature => formatFeature(feature).toLowerCase())
    .join(' ');
  return [
    adversary.name,
    adversary.description,
    adversary.motivesAndTactics,
    adversary.role,
    adversary.attack.name,
    experiences,
    features,
  ]
    .join(' ')
    .toLowerCase();
}

function getAdversaryId(adversary: AdversaryItem): string {
  return adversary.name;
}

function getAdversaryCopyText(adversary: AdversaryItem): string {
  const lines: string[] = [];
  lines.push(adversary.name);
  lines.push(`Tier ${adversary.tier} · ${adversary.role}`);
  lines.push('');
  lines.push(adversary.description);
  if (adversary.motivesAndTactics) {
    lines.push('');
    lines.push(`Motives & Tactics: ${adversary.motivesAndTactics}`);
  }
  lines.push('');
  lines.push(`Difficulty: ${adversary.difficulty}`);
  lines.push(`Thresholds: ${formatThresholds(adversary.thresholds)}`);
  lines.push(`HP: ${adversary.hp}`);
  lines.push(`Stress: ${adversary.stress}`);
  lines.push('');
  lines.push(
    `Attack: ${adversary.attack.modifier} ${adversary.attack.name} · ${adversary.attack.range} · ${adversary.attack.damage}`
  );
  if (adversary.experiences.length > 0) {
    lines.push('');
    lines.push('Experiences:');
    for (const exp of adversary.experiences) {
      lines.push(`- ${formatExperience(exp)}`);
    }
  }
  if (adversary.features.length > 0) {
    lines.push('');
    lines.push('Features:');
    for (const feature of adversary.features) {
      lines.push(`- ${formatFeature(feature)}`);
    }
  }
  return lines.join('\n');
}

// ─── Filtering ───

function filterAdversaries(
  items: AdversaryItem[],
  search: string,
  activeFilters: Set<string>
) {
  const activeTiers = new Set<string>();
  const activeRoles = new Set<string>();
  for (const id of activeFilters) {
    const [type, value] = id.split(':');
    if (type === 'tier') activeTiers.add(value);
    if (type === 'role') activeRoles.add(value);
  }

  return items.filter(adversary => {
    if (activeTiers.size > 0 && !activeTiers.has(adversary.tier)) return false;
    if (activeRoles.size > 0 && !activeRoles.has(adversary.role)) return false;
    if (!search) return true;
    return getAdversarySearchText(adversary).includes(search.toLowerCase());
  });
}

// ─── Detail Components ───

function AdversaryDetailHeader({ adversary }: { adversary: AdversaryItem }) {
  return (
    <div className="mb-4 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-orange-600 p-5">
      <div className="rounded-lg bg-black/30 p-4">
        <h2 className="text-2xl font-semibold text-white drop-shadow">
          <Skull className="mr-2 inline-block size-7" />
          {adversary.name}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
            <TierIcon tier={adversary.tier} className="mr-1 size-4" /> Tier{' '}
            {adversary.tier}
          </Badge>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
                <RoleIcon role={adversary.role} className="mr-1 size-4" />{' '}
                {adversary.role}
              </Badge>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              {getRoleDescription(adversary.role)}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

function AdversaryStatsGrid({ adversary }: { adversary: AdversaryItem }) {
  return (
    <div className="bg-card grid w-full grid-cols-2 gap-4 rounded-lg border p-4 text-sm">
      <div className="col-span-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              <Target className="size-3" />
              Core Stats
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Difficulty, thresholds, hit points, and stress.
          </TooltipContent>
        </Tooltip>
      </div>
      <div>
        <span className="font-semibold">Difficulty</span> {adversary.difficulty}
      </div>
      <div>
        <span className="font-semibold">Thresholds</span>{' '}
        {formatThresholds(adversary.thresholds)}
      </div>
      <div>
        <span className="font-semibold">HP</span> {adversary.hp}
      </div>
      <div>
        <span className="font-semibold">Stress</span> {adversary.stress}
      </div>
    </div>
  );
}

function AdversaryAttackPanel({ adversary }: { adversary: AdversaryItem }) {
  return (
    <div className="w-full rounded-lg border border-red-500/30 bg-gradient-to-r from-red-500/10 to-rose-500/10 p-4">
      <div className="mb-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-red-700 uppercase dark:text-red-300">
              <Swords className="size-3" />
              Attack
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Primary attack modifier, range, and damage.
          </TooltipContent>
        </Tooltip>
      </div>
      <p className="text-sm">
        <span className="font-semibold">ATK</span> {adversary.attack.modifier}{' '}
        {adversary.attack.name} · {adversary.attack.range} ·{' '}
        {adversary.attack.damage}
      </p>
    </div>
  );
}

function AdversaryExperiences({ adversary }: { adversary: AdversaryItem }) {
  if (adversary.experiences.length === 0) return null;
  return (
    <div className="bg-card w-full rounded-lg border p-4">
      <div className="mb-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300">
              <Brain className="size-3" />
              Experiences
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Specialized skills and bonuses this adversary brings.
          </TooltipContent>
        </Tooltip>
      </div>
      <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
        {adversary.experiences.map((experience, idx) => (
          <li key={idx}>{formatExperience(experience)}</li>
        ))}
      </ul>
    </div>
  );
}

function AdversaryFeatures({ adversary }: { adversary: AdversaryItem }) {
  if (adversary.features.length === 0) return null;
  return (
    <div className="bg-card w-full rounded-lg border p-4">
      <div className="mb-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
              <Sparkles className="size-3" />
              Features
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Special abilities, traits, and behaviors.
          </TooltipContent>
        </Tooltip>
      </div>
      <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
        {adversary.features.map((feature, idx) => (
          <li key={idx}>{formatFeature(feature)}</li>
        ))}
      </ul>
    </div>
  );
}

function AdversaryDetail({ adversary }: { adversary: AdversaryItem }) {
  return (
    <div className="w-full space-y-5">
      <AdversaryDetailHeader adversary={adversary} />
      <div className="bg-card w-full space-y-2 rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
              <Skull className="size-3" />
              Overview
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            General description and summary.
          </TooltipContent>
        </Tooltip>
        <p className="text-muted-foreground text-sm">{adversary.description}</p>
      </div>
      <div className="bg-card w-full space-y-2 rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-1 inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-300">
              <Compass className="size-3" />
              Motives & Tactics
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            How this adversary behaves and what drives it.
          </TooltipContent>
        </Tooltip>
        <p className="text-muted-foreground text-sm">
          {adversary.motivesAndTactics}
        </p>
      </div>
      <AdversaryStatsGrid adversary={adversary} />
      <AdversaryAttackPanel adversary={adversary} />
      <AdversaryExperiences adversary={adversary} />
      <AdversaryFeatures adversary={adversary} />
    </div>
  );
}

// ─── List Item ───

function AdversaryListItem({
  adversary,
  isSelected,
  onClick,
  compareButton,
}: {
  adversary: AdversaryItem;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const tierBadge = tierColors[adversary.tier] ?? defaultBadgeColor;
  const roleBadge = roleColors[adversary.role] ?? defaultBadgeColor;

  return (
    <CompactListItem
      id={getAdversaryId(adversary)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe="bg-red-500"
      icon={<Skull className="size-4 text-red-500" />}
      title={adversary.name}
      subtitle={`D ${adversary.difficulty} · HP ${adversary.hp} · S ${adversary.stress} · ${adversary.attack.modifier} ${adversary.attack.name}`}
      badges={[
        <Badge
          key="t"
          variant="outline"
          className={`shrink-0 text-[10px] ${tierBadge}`}
        >
          T{adversary.tier}
        </Badge>,
        <Badge
          key="r"
          variant="outline"
          className={`shrink-0 text-[10px] ${roleBadge}`}
        >
          {adversary.role}
        </Badge>,
      ]}
      rightContent={compareButton}
    />
  );
}

// ─── Page Config ───

const config: ReferencePageConfig<AdversaryItem> = {
  routePath: '/references/adversaries',
  routeName: 'adversaries',
  title: 'adversaries',
  items: ADVERSARIES,
  getId: getAdversaryId,
  getName: item => item.name,
  sortOptions: [
    {
      key: 'name',
      label: 'Name',
      sort: (a, b) => a.name.localeCompare(b.name),
    },
    {
      key: 'tier',
      label: 'Tier',
      sort: (a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier),
    },
    {
      key: 'role',
      label: 'Role',
      sort: (a, b) => a.role.localeCompare(b.role),
    },
  ],
  defaultSortKey: 'name',
  filterConfig: {
    generateChips: (_items, activeFilters) => {
      const chips = [];
      for (const tier of TIERS) {
        chips.push({
          id: `tier:${tier}`,
          label: `Tier ${tier}`,
          active: activeFilters.has(`tier:${tier}`),
        });
      }
      const roles = [
        'Bruiser',
        'Horde',
        'Leader',
        'Minion',
        'Ranged',
        'Skulk',
        'Social',
        'Solo',
        'Standard',
        'Support',
      ];
      for (const role of roles) {
        chips.push({
          id: `role:${role}`,
          label: role,
          active: activeFilters.has(`role:${role}`),
        });
      }
      return chips;
    },
    apply: (items, search, activeFilters) =>
      filterAdversaries(items, search, activeFilters),
  },
  groupBy: items => {
    const groups: Record<string, AdversaryItem[]> = {};
    for (const item of items) {
      const key = `Tier ${item.tier}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    }
    const order = ['Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'];
    return order
      .map(key => ({ label: key, items: groups[key] ?? [] }))
      .filter(g => g.items.length > 0);
  },
  renderListItem: ({ item, isSelected, onClick, compareButton }) => (
    <AdversaryListItem
      adversary={item}
      isSelected={isSelected}
      onClick={onClick}
      compareButton={compareButton}
    />
  ),
  renderDetail: item => <AdversaryDetail adversary={item} />,
  detailTitle: item => item.name,
  detailSubtitle: item => `Tier ${item.tier} · ${item.role}`,
  getCopyText: getAdversaryCopyText,
  getCompareItem: item => ({
    id: getAdversaryId(item),
    name: item.name,
    data: item,
  }),
  renderComparison: (items: ComparisonItem<AdversaryItem>[]) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(item => (
        <div key={item.id} className="min-w-0">
          <AdversaryDetail adversary={item.data} />
        </div>
      ))}
    </div>
  ),
  compareTitle: 'Compare Adversaries',
};

// ─── Main Page ───

function AdversariesReferencePage() {
  const searchParams = Route.useSearch();
  return (
    <ReferencePage
      config={config}
      initialSearchQuery={searchParams.q}
      initialSortBy={searchParams.sort}
      initialSortDir={searchParams.dir}
      initialFilters={searchParams.f}
    />
  );
}
