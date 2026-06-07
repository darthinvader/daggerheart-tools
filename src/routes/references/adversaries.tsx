// Adversaries reference page — Browser pattern

import { createFileRoute } from '@tanstack/react-router';
import * as React from 'react';
import { z } from 'zod';

import { roleColors } from '@/components/homebrew/homebrew-list-config';
import { ReferencePageSkeleton } from '@/components/references';
import {
  CompactListItem,
  CompareColumn,
  CompareGrid,
  DetailBody,
  DetailEntryList,
  DetailMeta,
  DetailProse,
  DetailSection,
  DetailStat,
  DetailStatGrid,
  getAdversaryDamageValueHint,
  getAdversaryRoleTooltip,
  getAdversaryThresholdsValueHint,
  getAttackModifierHint,
  getReferenceEquipmentTooltip,
  getTierValueHint,
  HINT,
  MetaBadge,
  type ReferencePageConfig,
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser';
import {
  buildTierFilterChips,
  filterBySearchText,
  matchesFilterSet,
  parseFilterChips,
} from '@/components/references/browser/filter-utils';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import type { ComparisonItem } from '@/components/references/compare-context';
import { Badge } from '@/components/ui/badge';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { TIERS } from '@/lib/constants';
import type { Adversary } from '@/lib/schemas/adversaries';
import { cn } from '@/lib/utils';
import { tierColors } from '@/lib/utils/tier-colors';

export const Route = createFileRoute('/references/adversaries')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadAdversaries()),
  pendingMs: 0,
  component: AdversariesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'tier', 'role']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  errorComponent: ({ error }) => <RouteErrorFallback error={error} />,
});

type AdversaryItem = Adversary;

const adversarySearchCache = new WeakMap<AdversaryItem, string>();

const defaultBadgeColor = 'bg-muted/50 text-foreground border-border';

const FEATURE_TYPE_STYLES: Record<string, string> = {
  Passive: 'bg-muted/60 text-muted-foreground border-border',
  Action: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
  Reaction:
    'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
};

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

interface ParsedFeature {
  name: string;
  type?: string;
  description: string;
}

function parseFeature(feature: Adversary['features'][number]): ParsedFeature {
  if (typeof feature === 'string') {
    const match = feature.match(/^(.+?)\s*-\s*([^:]+):\s*(.+)$/);
    if (match) {
      return {
        name: match[1].trim(),
        type: match[2].trim(),
        description: match[3].trim(),
      };
    }
    return { name: feature, description: '' };
  }
  return {
    name: feature.name,
    type: feature.type,
    description: feature.description,
  };
}

interface ParsedExperience {
  name: string;
  bonus?: string;
  description?: string;
}

function parseExperience(
  exp: Adversary['experiences'][number]
): ParsedExperience {
  if (typeof exp === 'string') {
    const match = exp.match(/^(.+?)\s*([+-]\d+)\s*$/);
    if (match) {
      return { name: match[1].trim(), bonus: match[2] };
    }
    return { name: exp };
  }
  const bonus = exp.bonus >= 0 ? `+${exp.bonus}` : `${exp.bonus}`;
  return {
    name: exp.name,
    bonus,
    description: exp.description,
  };
}

function FeatureTypeBadge({ type }: { type: string }) {
  const style =
    FEATURE_TYPE_STYLES[type] ??
    'bg-muted/60 text-muted-foreground border-border';
  return (
    <Badge variant="outline" className={cn('py-0 text-[10px]', style)}>
      {type}
    </Badge>
  );
}

function getAdversarySearchText(adversary: AdversaryItem) {
  const cached = adversarySearchCache.get(adversary);
  if (cached) return cached;

  const experiences = adversary.experiences
    .map(exp => formatExperience(exp).toLowerCase())
    .join(' ');
  const features = adversary.features
    .map(feature => formatFeature(feature).toLowerCase())
    .join(' ');
  const text = [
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
  adversarySearchCache.set(adversary, text);
  return text;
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

const ADVERSARY_ROLES = [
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
] as const;

function filterAdversaries(
  items: AdversaryItem[],
  search: string,
  activeFilters: Set<string>
) {
  const { tier: activeTiers, role: activeRoles } = parseFilterChips(
    activeFilters,
    ['tier', 'role']
  );

  const filtered = items.filter(
    adversary =>
      matchesFilterSet(activeTiers, adversary.tier) &&
      matchesFilterSet(activeRoles, adversary.role)
  );

  return filterBySearchText(
    filtered,
    search,
    getAdversarySearchText,
    adversarySearchCache
  );
}

// ─── Detail Components ───

function MotiveChips({ text }: { text: string }) {
  const motives = text
    .split(',')
    .map(motive => motive.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-wrap gap-1.5">
      {motives.map(motive => (
        <Badge key={motive} variant="outline" className="text-xs font-normal">
          {motive}
        </Badge>
      ))}
    </div>
  );
}

function AdversaryDetailMeta({ adversary }: { adversary: AdversaryItem }) {
  return (
    <DetailMeta>
      <MetaBadge
        hint={getTierValueHint(adversary.tier)}
        variant="outline"
        className={tierColors[adversary.tier]}
      >
        Tier {adversary.tier}
      </MetaBadge>
      <MetaBadge
        hint={getAdversaryRoleTooltip(adversary.role)}
        variant="outline"
        className={roleColors[adversary.role]}
      >
        {adversary.role}
      </MetaBadge>
    </DetailMeta>
  );
}

function AdversaryDetail({
  adversary,
  compare = false,
}: {
  adversary: AdversaryItem;
  compare?: boolean;
}) {
  const statsSection = (
    <DetailSection title="Core stats" compare={compare}>
      <DetailStatGrid compare={compare}>
        <DetailStat
          label="Difficulty"
          value={adversary.difficulty}
          hint={HINT.difficulty}
          valueHint={`PCs need ${adversary.difficulty}+ on 2d12 + trait attack rolls (this adversary’s Evasion).`}
          compare={compare}
        />
        <DetailStat
          label="Thresholds"
          value={formatThresholds(adversary.thresholds)}
          hint={HINT.thresholds}
          valueHint={getAdversaryThresholdsValueHint(adversary.thresholds)}
          compare={compare}
        />
        <DetailStat
          label="HP"
          value={adversary.hp}
          hint={HINT.hp}
          valueHint={`This adversary marks HP when damage crosses its thresholds — ${adversary.hp} HP total.`}
          compare={compare}
        />
        <DetailStat
          label="Stress"
          value={adversary.stress}
          hint={HINT.stress}
          valueHint={`Can mark up to ${adversary.stress} Stress before becoming Vulnerable.`}
          compare={compare}
        />
      </DetailStatGrid>
    </DetailSection>
  );

  const attackSection = (
    <DetailSection title="Attack" compare={compare}>
      <DetailStatGrid compare={compare}>
        <DetailStat
          label="Modifier"
          value={adversary.attack.modifier}
          hint={HINT.attackMod}
          valueHint={getAttackModifierHint(String(adversary.attack.modifier))}
          compare={compare}
        />
        <DetailStat
          label="Attack"
          value={adversary.attack.name}
          hint={HINT.attackName}
          valueHint={`${adversary.attack.name} — ${adversary.attack.range}, ${adversary.attack.damage} on a hit.`}
          compare={compare}
        />
        <DetailStat
          label="Range"
          value={adversary.attack.range}
          hint={HINT.range}
          valueHint={
            getReferenceEquipmentTooltip(adversary.attack.range) ??
            adversary.attack.range
          }
          compare={compare}
        />
        <DetailStat
          label="Damage"
          value={adversary.attack.damage}
          hint={HINT.damage}
          valueHint={getAdversaryDamageValueHint(
            adversary.attack.damage,
            adversary.attack.name
          )}
          compare={compare}
        />
      </DetailStatGrid>
    </DetailSection>
  );

  const overviewSection = (
    <DetailSection title="Overview" compare={compare}>
      <DetailProse>{adversary.description}</DetailProse>
    </DetailSection>
  );

  const motivesSection = adversary.motivesAndTactics ? (
    <DetailSection title="Motives & Tactics" compare={compare}>
      <MotiveChips text={adversary.motivesAndTactics} />
    </DetailSection>
  ) : compare ? (
    <DetailSection title="Motives & Tactics" compare>
      <DetailProse>—</DetailProse>
    </DetailSection>
  ) : null;

  const experiencesSection =
    adversary.experiences.length > 0 ? (
      <DetailSection title="Experiences" compare={compare}>
        <DetailEntryList
          entries={adversary.experiences.map(exp => {
            const parsed = parseExperience(exp);
            return {
              title: parsed.name,
              badge: parsed.bonus ? (
                <Badge
                  variant="outline"
                  className="py-0 font-mono text-[10px] tabular-nums"
                >
                  {parsed.bonus}
                </Badge>
              ) : undefined,
              body: parsed.description,
            };
          })}
        />
      </DetailSection>
    ) : compare ? (
      <DetailSection title="Experiences" compare>
        <DetailProse>—</DetailProse>
      </DetailSection>
    ) : null;

  const featuresSection =
    adversary.features.length > 0 ? (
      <DetailSection title="Features" compare={compare}>
        <DetailEntryList
          entries={adversary.features.map(feature => {
            const parsed = parseFeature(feature);
            return {
              title: parsed.name,
              badge: parsed.type ? (
                <FeatureTypeBadge type={parsed.type} />
              ) : undefined,
              body: parsed.description || undefined,
            };
          })}
        />
      </DetailSection>
    ) : compare ? (
      <DetailSection title="Features" compare>
        <DetailProse>—</DetailProse>
      </DetailSection>
    ) : null;

  return (
    <DetailBody>
      {compare ? (
        <>
          {statsSection}
          {attackSection}
          {overviewSection}
          {motivesSection}
          {experiencesSection}
          {featuresSection}
        </>
      ) : (
        <>
          {overviewSection}
          {motivesSection}
          {statsSection}
          {attackSection}
          {experiencesSection}
          {featuresSection}
        </>
      )}
    </DetailBody>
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
      title={adversary.name}
      subtitle={`HP ${adversary.hp} · Stress ${adversary.stress} · Diff. ${adversary.difficulty} · ${adversary.attack.modifier} ${adversary.attack.name}`}
      badges={
        <>
          <MetaBadge
            compact
            hint={getTierValueHint(adversary.tier)}
            variant="outline"
            className={tierBadge}
          >
            Tier {adversary.tier}
          </MetaBadge>
          <MetaBadge
            compact
            hint={getAdversaryRoleTooltip(adversary.role)}
            variant="outline"
            className={roleBadge}
          >
            {adversary.role}
          </MetaBadge>
        </>
      }
      rightContent={compareButton}
    />
  );
}

// ─── Page Config ───

function createAdversariesConfig(
  items: AdversaryItem[]
): ReferencePageConfig<AdversaryItem> {
  return {
    routePath: '/references/adversaries',
    routeName: 'adversaries',
    title: 'adversaries',
    items,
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
      generateChips: (_items, activeFilters) => [
        ...buildTierFilterChips(TIERS, activeFilters),
        ...ADVERSARY_ROLES.map(role => ({
          id: `role:${role}`,
          label: role,
          active: activeFilters.has(`role:${role}`),
        })),
      ],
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
    detailSubtitle: item =>
      `D ${item.difficulty} · HP ${item.hp} · ${item.attack.modifier} ${item.attack.name}`,
    detailMeta: item => <AdversaryDetailMeta adversary={item} />,
    getCopyText: getAdversaryCopyText,
    getCompareItem: item => ({
      id: getAdversaryId(item),
      name: item.name,
      data: item,
    }),
    renderComparison: (items: ComparisonItem<AdversaryItem>[]) => (
      <CompareGrid>
        {items.map(item => (
          <CompareColumn
            key={item.id}
            title={item.name}
            subtitle={`D ${item.data.difficulty} · HP ${item.data.hp} · S ${item.data.stress}`}
            meta={<AdversaryDetailMeta adversary={item.data} />}
          >
            <AdversaryDetail adversary={item.data} compare />
          </CompareColumn>
        ))}
      </CompareGrid>
    ),
    compareTitle: 'Compare Adversaries',
  };
}

// ─── Main Page ───

function AdversariesReferencePage() {
  const items = Route.useLoaderData();
  const config = useLoaderReferenceConfig(items, createAdversariesConfig);
  const searchParams = Route.useSearch();
  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
