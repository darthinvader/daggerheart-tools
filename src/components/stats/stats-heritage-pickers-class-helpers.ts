/**
 * Stats heritage pickers — class/subclass read-panel mappers + finalizer.
 *
 * Pure helpers that turn `GameClass` / `GameSubclass` / `ClassDetailsData`
 * into `HeritageReadPanel` props, and that merge subclass disabled-feature
 * defaults when committing a class selection.
 */
import type { ClassDetailsData } from '@/components/class-selector/class-details/types';
import {
  type GameClass,
  type GameSubclass,
  getSubclassByName,
} from '@/lib/data/classes';
import type { ClassSelection } from '@/lib/schemas/class-selection';

import {
  classDetailsToStats,
  subclassFeaturesToReadFeatures,
} from './stats-heritage-mappers';
import {
  buildSubclassUnlockState,
  mergeSubclassDisabledDefaults,
  subclassFeatureBadges,
} from './stats-heritage-read-utils';

type ReadPanelProps = Parameters<
  typeof import('./stats-heritage-read-panel').HeritageReadPanel
>[0];

function classDetailsDataToReadProps(data: ClassDetailsData): ReadPanelProps {
  return {
    hero: data.className,
    badges: data.domains,
    stats: classDetailsToStats(data),
    blurb: data.description,
    features: [
      ...(data.classFeatures?.map(f => ({
        label: 'Class feature',
        name: f.name,
        description: f.description,
        tone: 'primary' as const,
      })) ?? []),
      ...(data.hopeFeature
        ? [
            {
              label: `Hope · ${data.hopeFeature.hopeCost}`,
              name: data.hopeFeature.name,
              description: data.hopeFeature.description,
              tone: 'community' as const,
            },
          ]
        : []),
    ],
  };
}

export function gameClassToReadProps(gameClass: GameClass): ReadPanelProps {
  return classDetailsDataToReadProps({
    className: gameClass.name,
    subclassName: '',
    domains: gameClass.domains ? [...gameClass.domains] : undefined,
    description: gameClass.description,
    classFeatures: gameClass.classFeatures,
    hopeFeature: gameClass.hopeFeature,
    startingHitPoints: gameClass.startingHitPoints,
    startingEvasion: gameClass.startingEvasion,
  });
}

export function subclassToReadProps(
  gameClass: GameClass,
  subclass: GameSubclass,
  currentLevel = 1,
  unlockedSubclassFeatures?: Record<string, string[]>
): ReadPanelProps {
  const unlockState = buildSubclassUnlockState(unlockedSubclassFeatures);
  const previewDisabled = mergeSubclassDisabledDefaults(
    gameClass.name,
    subclass,
    currentLevel,
    unlockedSubclassFeatures,
    undefined,
    []
  );
  return {
    hero: subclass.name,
    subtitle: gameClass.name,
    badges:
      subclass.features && subclass.features.length > 0
        ? subclassFeatureBadges(subclass.features)
        : undefined,
    blurb: subclass.description,
    features: subclassFeaturesToReadFeatures(
      gameClass.name,
      subclass.features ?? [],
      previewDisabled,
      undefined,
      unlockState,
      currentLevel
    ),
  };
}

export function finalizeClassSelection(
  base: ClassSelection,
  gameClass: GameClass,
  subclass: GameSubclass | undefined,
  currentLevel: number,
  unlockedSubclassFeatures: Record<string, string[]> | undefined,
  previousSelection: ClassSelection | null
): ClassSelection {
  if (!subclass) return base;
  const previousSubclassName =
    previousSelection?.classes?.find(p => p.className === gameClass.name)
      ?.subclassName ?? previousSelection?.subclassName?.split(' / ')[0];
  const previousSubclass = previousSubclassName
    ? getSubclassByName(gameClass.name, previousSubclassName)
    : undefined;
  const previousFeatureNames =
    previousSubclass?.features?.map(f => f.name) ?? [];

  return {
    ...base,
    disabledFeatures: mergeSubclassDisabledDefaults(
      gameClass.name,
      subclass,
      currentLevel,
      unlockedSubclassFeatures,
      previousSelection?.disabledFeatures,
      previousFeatureNames
    ),
  };
}
