import { getSubclassByName } from '@/lib/data/classes/lookup';

export type HeritageReadFeatureInput = {
  label: string;
  name: string;
  description?: string;
  tone: 'primary' | 'secondary' | 'community' | 'class';
  enabled?: boolean;
  onToggle?: () => void;
  /** When true, feature is shown but cannot be toggled. */
  locked?: boolean;
  /** Specialization / mastery active before the character reaches that level. */
  levelGated?: boolean;
};

export type HeritageReadToggleOptions = {
  disabledFeatures?: readonly string[];
  onToggleFeature?: (featureName: string) => void;
  unlockedSubclassFeatures?: Record<string, string[]>;
  currentLevel?: number;
  /** Class read only — include subclass feature rows (default false). */
  includeSubclassFeatures?: boolean;
};

export type HeritageLevelAdvisory = {
  id: string;
  message: string;
};

export function toggleDisabledFeature(
  disabled: string[] | undefined,
  featureName: string
): string[] {
  const set = new Set(disabled ?? []);
  if (set.has(featureName)) {
    set.delete(featureName);
  } else {
    set.add(featureName);
  }
  return [...set];
}

export function buildSubclassUnlockState(
  unlockedSubclassFeatures: Record<string, string[]> | undefined
): Record<string, boolean> {
  const state: Record<string, boolean> = {};
  if (!unlockedSubclassFeatures) return state;
  for (const [key, features] of Object.entries(unlockedSubclassFeatures)) {
    const [clsName] = key.split(':');
    for (const featureName of features) {
      state[`${clsName}:${featureName}`] = true;
    }
  }
  return state;
}

export function isSubclassFeatureUnlocked(
  className: string,
  featureName: string,
  featureType: string | undefined,
  unlockState: Record<string, boolean>
): boolean {
  if (unlockState[`${className}:${featureName}`]) return true;
  return (featureType ?? 'foundation') === 'foundation';
}

export function subclassFeatureRequiredLevel(
  featureType: string | undefined,
  featureLevel?: number
): number {
  if (featureLevel != null) return featureLevel;
  if (featureType === 'specialization') return 5;
  if (featureType === 'mastery') return 8;
  return 1;
}

export function subclassFeatureTypeLabel(
  featureType: string | undefined,
  level?: number
): string {
  const base =
    featureType === 'specialization'
      ? 'Specialization'
      : featureType === 'mastery'
        ? 'Mastery'
        : featureType
          ? `${featureType.charAt(0).toUpperCase()}${featureType.slice(1)}`
          : 'Subclass feature';
  return level ? `${base} · L${level}` : base;
}

export function isSubclassFeatureBelowLevel(
  currentLevel: number,
  featureType: string | undefined,
  featureLevel?: number
): boolean {
  const type = featureType ?? 'foundation';
  if (type === 'foundation') return false;
  return currentLevel < subclassFeatureRequiredLevel(type, featureLevel);
}

export function collectSubclassLevelAdvisories(
  selection: {
    className?: string;
    subclassName?: string;
    classes?: ReadonlyArray<{ className: string; subclassName?: string }>;
    disabledFeatures?: readonly string[];
  } | null,
  unlockedSubclassFeatures: Record<string, string[]> | undefined,
  currentLevel: number
): HeritageLevelAdvisory[] {
  if (!selection?.className) return [];

  const unlockState = buildSubclassUnlockState(unlockedSubclassFeatures);
  const pairs =
    selection.classes ??
    ([
      {
        className: selection.className,
        subclassName: selection.subclassName,
      },
    ] as const);

  const advisories: HeritageLevelAdvisory[] = [];
  const seen = new Set<string>();

  for (const pair of pairs) {
    if (!pair.subclassName) continue;
    const subclass = getSubclassByName(pair.className, pair.subclassName);
    if (!subclass?.features?.length) continue;

    for (const feature of subclass.features) {
      const featureType = feature.type;
      const requiredLevel = subclassFeatureRequiredLevel(
        featureType,
        feature.level
      );
      const officiallyUnlocked = isSubclassFeatureUnlocked(
        pair.className,
        feature.name,
        featureType,
        unlockState
      );
      const enabled = !(selection.disabledFeatures ?? []).includes(
        feature.name
      );
      if (!enabled) continue;

      const belowLevel = isSubclassFeatureBelowLevel(
        currentLevel,
        featureType,
        feature.level
      );
      const earlyUnlock =
        !officiallyUnlocked &&
        (featureType === 'specialization' || featureType === 'mastery');

      if (!belowLevel && !earlyUnlock) continue;

      const id = `${pair.className}:${pair.subclassName}:${feature.name}`;
      if (seen.has(id)) continue;
      seen.add(id);

      const typeLabel = subclassFeatureTypeLabel(featureType, feature.level);

      if (belowLevel) {
        advisories.push({
          id,
          message: `${feature.name} (${typeLabel} L${requiredLevel}) is active at level ${currentLevel} — it normally unlocks at level ${requiredLevel}.`,
        });
      } else if (earlyUnlock) {
        advisories.push({
          id,
          message: `${feature.name} (${typeLabel} L${requiredLevel}) is active without a level-up unlock — fine for homebrew, but not standard progression.`,
        });
      }
    }
  }

  return advisories;
}

export function withFeatureToggle(
  feature: Omit<
    HeritageReadFeatureInput,
    'enabled' | 'onToggle' | 'locked' | 'levelGated'
  >,
  disabledFeatures: readonly string[] | undefined,
  onToggleFeature: ((featureName: string) => void) | undefined,
  options?: { locked?: boolean; levelGated?: boolean }
): HeritageReadFeatureInput {
  const locked = options?.locked ?? false;
  const enabled = !(disabledFeatures ?? []).includes(feature.name);
  return {
    ...feature,
    enabled,
    locked,
    levelGated: options?.levelGated ?? false,
    onToggle:
      locked || !onToggleFeature
        ? undefined
        : () => onToggleFeature(feature.name),
  };
}

export function ancestryInfoBadges(ancestry: {
  heightRange?: string;
  lifespan?: string;
  physicalCharacteristics?: readonly string[];
}): string[] {
  return [
    ancestry.heightRange,
    ancestry.lifespan,
    ...(ancestry.physicalCharacteristics ?? []),
  ].filter((badge): badge is string => Boolean(badge));
}

export function subclassFeatureBadges(
  features: ReadonlyArray<{
    type?: string;
    level?: number;
  }>
): string[] {
  const badges = new Set<string>();
  for (const feature of features) {
    if (!feature.type) continue;
    const label = `${feature.type.charAt(0).toUpperCase()}${feature.type.slice(1)}`;
    badges.add(feature.level ? `${label} L${feature.level}` : label);
  }
  return [...badges];
}

/** Subclass features that should start disabled for the current level / unlock state. */
export function subclassFeaturesDisabledByDefault(
  className: string,
  subclass: {
    name: string;
    features?: ReadonlyArray<{ name: string; type?: string; level?: number }>;
  },
  currentLevel: number,
  unlockedSubclassFeatures: Record<string, string[]> | undefined
): string[] {
  const unlockState = buildSubclassUnlockState(unlockedSubclassFeatures);
  const disabled: string[] = [];

  for (const feature of subclass.features ?? []) {
    const featureType = feature.type;
    if (isSubclassFeatureBelowLevel(currentLevel, featureType, feature.level)) {
      disabled.push(feature.name);
      continue;
    }
    if (
      !isSubclassFeatureUnlocked(
        className,
        feature.name,
        featureType,
        unlockState
      )
    ) {
      disabled.push(feature.name);
    }
  }

  return disabled;
}

export function mergeSubclassDisabledDefaults(
  className: string,
  subclass: {
    name: string;
    features?: ReadonlyArray<{ name: string; type?: string; level?: number }>;
  },
  currentLevel: number,
  unlockedSubclassFeatures: Record<string, string[]> | undefined,
  previousDisabled: readonly string[] | undefined,
  previousSubclassFeatureNames: readonly string[]
): string[] {
  const kept = (previousDisabled ?? []).filter(
    name => !previousSubclassFeatureNames.includes(name)
  );
  const nextDisabled = subclassFeaturesDisabledByDefault(
    className,
    subclass,
    currentLevel,
    unlockedSubclassFeatures
  );
  return [...new Set([...kept, ...nextDisabled])];
}
