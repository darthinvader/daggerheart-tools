/**
 * Battle tracker detail panel — Character details orchestrator.
 *
 * Composes the identity header, heritage/class feature badges, primary +
 * secondary stat grids, core scores, conditions, and the collection sections
 * (equipment/experiences/loadout/vault/inventory) from sibling files.
 */
import {
  BookOpen,
  Crosshair,
  Dna,
  Heart,
  ScrollText,
  Sparkles,
  Star,
  Target,
  User,
  Users,
  Zap,
} from 'lucide-react';

import { DEFAULT_CONDITION_STYLE } from '@/components/conditions/condition-defaults';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  deriveFeatureUnlocks,
  getUnlockedFeatures,
} from '@/features/characters/logic/features';
import { getAncestryByName, getCommunityByName } from '@/lib/schemas/identity';
import { cn } from '@/lib/utils';

import type { CharacterTracker } from '../types';
import {
  CharacterEquipmentSection,
  CharacterExperiencesSection,
  CharacterInventorySection,
  CharacterLoadoutSection,
  CharacterVaultSection,
} from './detail-panel-character-sections';
import { getSecondaryStats } from './detail-panel-character-stats';
import { NotesField } from './detail-panel-shared';
import { PrimaryStat, SecondaryStat } from './detail-panel-stat-blocks';
import { CORE_SCORE_CONFIG } from './detail-panel-styles';

export function CharacterDetails({
  item,
  useMassiveThreshold,
  onChange,
}: {
  item: CharacterTracker;
  useMassiveThreshold?: boolean;
  onChange: (id: string, fn: (c: CharacterTracker) => CharacterTracker) => void;
}) {
  const isLinked = item.isLinkedCharacter === true;

  return (
    <div className="space-y-4">
      <CharacterLinkedNotice isLinked={isLinked} />
      <CharacterIdentityHeader item={item} />
      <CharacterHeritageClassSection item={item} />
      <CharacterPrimaryStatsGrid item={item} />
      <CharacterSecondaryStatsGrid
        item={item}
        useMassiveThreshold={useMassiveThreshold}
      />
      <CharacterCoreScoresSection item={item} />
      <CharacterConditionsSection conditions={item.conditions} />
      <CharacterMassiveThresholdNotice
        thresholds={item.thresholds}
        useMassiveThreshold={useMassiveThreshold}
      />
      <Separator />
      <CharacterEquipmentSection equipment={item.equipment} />
      <CharacterExperiencesSection experiences={item.experiences} />
      <CharacterLoadoutSection loadout={item.loadout} />
      <CharacterVaultSection vaultCards={item.vaultCards} />
      <CharacterInventorySection inventory={item.inventory} />
      <Separator />
      <NotesField
        value={item.notes}
        onChange={v => onChange(item.id, c => ({ ...c, notes: v }))}
      />
    </div>
  );
}

function CharacterLinkedNotice({ isLinked }: { isLinked: boolean }) {
  if (!isLinked) return null;
  return (
    <div className="bg-primary/10 text-primary border-primary/30 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
      <span className="text-base">🔗</span>
      <span>Stats sync live from player. Only your notes are editable.</span>
    </div>
  );
}

function CharacterIdentityHeader({ item }: { item: CharacterTracker }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-full bg-blue-500/20 p-2">
        <User className="size-5 text-blue-500" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-semibold">{item.name}</h3>
        <p className="text-muted-foreground flex items-center gap-1 text-sm">
          <Sparkles className="size-3 text-amber-500" />
          {item.className ? (
            <>
              {item.className}
              {item.subclassName && ` · ${item.subclassName}`}
            </>
          ) : (
            'Player Character'
          )}
        </p>
        {(item.ancestry || item.community) && (
          <p className="text-muted-foreground mt-0.5 text-xs">
            {item.ancestry}
            {item.ancestry && item.community && ' · '}
            {item.community}
            {item.pronouns && ` (${item.pronouns})`}
          </p>
        )}
      </div>
      {item.level && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white">
                Lv {item.level}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>
                Level {item.level} · Tier {item.tier}
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );
}

type FeatureBadge = {
  name: string;
  description: string;
  enabled?: boolean;
  unlockLevel?: number;
  source?: 'class' | 'subclass' | 'ancestry' | 'community' | 'custom';
};

function buildAncestryFeatures(ancestryName?: string): FeatureBadge[] {
  if (!ancestryName) return [];
  const ancestry = getAncestryByName(ancestryName);
  if (!ancestry) return [];
  const badges: FeatureBadge[] = [
    {
      name: ancestry.primaryFeature.name,
      description: ancestry.primaryFeature.description,
      source: 'ancestry' as const,
      enabled: true,
    },
    {
      name: ancestry.secondaryFeature.name,
      description: ancestry.secondaryFeature.description,
      source: 'ancestry' as const,
      enabled: true,
    },
  ];
  return badges.filter(feature => feature.name.trim().length > 0);
}

function buildCommunityFeatures(communityName?: string): FeatureBadge[] {
  if (!communityName) return [];
  const community = getCommunityByName(communityName);
  if (!community) return [];
  const badges: FeatureBadge[] = [
    {
      name: community.feature.name,
      description: community.feature.description,
      source: 'community' as const,
      enabled: true,
    },
  ];
  return badges.filter(feature => feature.name.trim().length > 0);
}

function buildClassFeatures(item: CharacterTracker): FeatureBadge[] {
  if (!item.className) return [];
  const subclassName = item.subclassName ?? '';
  const all = deriveFeatureUnlocks(item.className, subclassName);
  const { current, future } = getUnlockedFeatures(all, item.level ?? 1);
  const toBadge = (
    feature: (typeof all)[number],
    enabled: boolean
  ): FeatureBadge => ({
    name: feature.name,
    description: feature.description,
    source: feature.source,
    enabled,
    unlockLevel: feature.level,
  });
  return [
    ...current.map(feature => toBadge(feature, true)),
    ...future.map(feature => toBadge(feature, false)),
  ];
}

function FeatureBadges({ features }: { features: FeatureBadge[] }) {
  if (features.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {features.map(feature => (
        <TooltipProvider key={`${feature.source ?? 'feature'}-${feature.name}`}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                variant="outline"
                className={cn(
                  'cursor-help text-[10px] leading-none',
                  feature.enabled
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-muted-foreground/30 text-muted-foreground'
                )}
              >
                {feature.name}
              </Badge>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <div className="space-y-1">
                <p className="text-sm font-semibold">{feature.name}</p>
                <p className="text-muted-foreground text-xs">
                  {feature.description}
                </p>
                {feature.unlockLevel !== undefined && (
                  <p className="text-muted-foreground text-[10px]">
                    {feature.enabled
                      ? `Enabled (level ${feature.unlockLevel})`
                      : `Unlocks at level ${feature.unlockLevel}`}
                  </p>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ))}
    </div>
  );
}

function CharacterHeritageClassSection({ item }: { item: CharacterTracker }) {
  const ancestryFeatures = buildAncestryFeatures(item.ancestry);
  const communityFeatures = buildCommunityFeatures(item.community);
  const classFeatures = buildClassFeatures(item);

  if (
    !item.ancestry &&
    !item.community &&
    !item.className &&
    ancestryFeatures.length === 0 &&
    communityFeatures.length === 0 &&
    classFeatures.length === 0
  ) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <ScrollText className="text-muted-foreground size-4" />
        <h4 className="text-sm font-medium">Heritage & Class</h4>
      </div>
      <div className="space-y-2">
        {item.ancestry && (
          <div className="rounded-md border p-2">
            <div className="mb-1 flex items-center gap-2">
              <Dna className="size-3 text-cyan-500" />
              <span className="text-xs font-semibold">{item.ancestry}</span>
            </div>
            <FeatureBadges features={ancestryFeatures} />
          </div>
        )}
        {item.community && (
          <div className="rounded-md border p-2">
            <div className="mb-1 flex items-center gap-2">
              <Users className="size-3 text-emerald-500" />
              <span className="text-xs font-semibold">{item.community}</span>
            </div>
            <FeatureBadges features={communityFeatures} />
          </div>
        )}
        {item.className && (
          <div className="rounded-md border p-2">
            <div className="mb-1 flex items-center gap-2">
              <BookOpen className="size-3 text-amber-500" />
              <span className="text-xs font-semibold">
                {item.className}
                {item.subclassName && ` · ${item.subclassName}`}
              </span>
            </div>
            <FeatureBadges features={classFeatures} />
          </div>
        )}
      </div>
    </div>
  );
}

function CharacterPrimaryStatsGrid({ item }: { item: CharacterTracker }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <PrimaryStat
        icon={<Heart className="text-red-500" />}
        value={item.hp.current}
        max={item.hp.max}
        label="HP"
        tooltip="Hit Points - Current health"
        colorClass="text-red-600 dark:text-red-400"
        borderClass="border-red-500/30 from-red-500/10 to-red-500/5"
      />
      <PrimaryStat
        icon={<Zap className="text-purple-500" />}
        value={item.stress.current}
        max={item.stress.max}
        label="Stress"
        tooltip="Stress - Mental strain"
        colorClass="text-purple-600 dark:text-purple-400"
        borderClass="border-purple-500/30 from-purple-500/10 to-purple-500/5"
      />
      {item.hope && (
        <PrimaryStat
          icon={<Star className="text-amber-500" />}
          value={item.hope.current}
          max={item.hope.max}
          label="Hope"
          tooltip="Hope - Spend for abilities"
          colorClass="text-amber-600 dark:text-amber-400"
          borderClass="border-amber-500/30 from-amber-500/10 to-amber-500/5"
        />
      )}
    </div>
  );
}

function CharacterSecondaryStatsGrid({
  item,
  useMassiveThreshold,
}: {
  item: CharacterTracker;
  useMassiveThreshold?: boolean;
}) {
  const stats = getSecondaryStats(item, useMassiveThreshold);
  return (
    <div className="grid grid-cols-4 gap-2">
      {stats.map(stat => (
        <SecondaryStat
          key={stat.key}
          icon={stat.icon}
          value={stat.value}
          label={stat.label}
          tooltip={stat.tooltip}
          colorClass={stat.colorClass}
          bgClass={stat.bgClass}
        />
      ))}
    </div>
  );
}

function CharacterCoreScoresSection({ item }: { item: CharacterTracker }) {
  const hasCoreScores =
    item.coreScores &&
    Object.values(item.coreScores).some(v => v !== undefined);
  if (!hasCoreScores) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Crosshair className="text-muted-foreground size-4" />
        <h4 className="text-sm font-medium">Core Scores</h4>
      </div>
      <div className="grid grid-cols-6 gap-1">
        {CORE_SCORE_CONFIG.map(({ key, label, color }) => {
          const value = item.coreScores?.[key];
          if (value === undefined) return null;
          const isPositive = value >= 0;
          return (
            <div
              key={key}
              className="bg-muted/30 rounded border p-1.5 text-center"
            >
              <p className={cn('text-sm font-bold', color)}>
                {isPositive ? '+' : ''}
                {value}
              </p>
              <p className="text-muted-foreground text-[9px] font-medium uppercase">
                {label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CharacterConditionsSection({
  conditions,
}: {
  conditions: CharacterTracker['conditions'];
}) {
  if (!conditions.items.length) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-red-500">Active Conditions</p>
      <div className="flex flex-wrap gap-1">
        {conditions.items.map(condition => {
          const def =
            conditions.customDefinitions?.[condition] ??
            DEFAULT_CONDITION_STYLE[condition];
          const tooltip = def?.description;
          const badge = (
            <Badge key={condition} variant="destructive" className="text-xs">
              {condition}
            </Badge>
          );
          if (!tooltip) return badge;
          return (
            <TooltipProvider key={condition}>
              <Tooltip>
                <TooltipTrigger asChild>{badge}</TooltipTrigger>
                <TooltipContent side="top">
                  <p className="text-xs">{tooltip}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </div>
    </div>
  );
}

function CharacterMassiveThresholdNotice({
  thresholds,
  useMassiveThreshold,
}: {
  thresholds?: CharacterTracker['thresholds'];
  useMassiveThreshold?: boolean;
}) {
  if (!useMassiveThreshold || !thresholds?.massive) return null;
  return (
    <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2">
      <Target className="size-4 text-red-500" />
      <div>
        <p className="text-sm font-medium text-red-600 dark:text-red-400">
          Massive Threshold Active
        </p>
        <p className="text-muted-foreground text-xs">
          {thresholds.massive}+ damage = mark 4 HP
        </p>
      </div>
    </div>
  );
}
