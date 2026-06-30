import type { ClassDetailsData } from '@/components/class-selector/class-details/types';
import { buildClassDetailsData } from '@/components/class-selector/class-display';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import type {
  AncestrySelection,
  CommunitySelection,
} from '@/lib/schemas/identity';

import {
  ancestryInfoBadges,
  buildSubclassUnlockState,
  type HeritageReadToggleOptions,
  isSubclassFeatureBelowLevel,
  isSubclassFeatureUnlocked,
  subclassFeatureBadges,
  subclassFeatureTypeLabel,
  withFeatureToggle,
} from './stats-heritage-read-utils';
import type {
  HeritageReadFeature,
  HeritageReadPanelProps,
  HeritageReadStat,
} from './stats-heritage-types';

export function classDetailsToStats(
  data: ClassDetailsData
): HeritageReadStat[] {
  const stats: HeritageReadStat[] = [];
  if (data.startingHitPoints != null) {
    stats.push({ label: 'HP', value: String(data.startingHitPoints) });
  }
  if (data.startingEvasion != null) {
    stats.push({ label: 'Evasion', value: String(data.startingEvasion) });
  }
  if (data.spellcastTrait) {
    stats.push({ label: 'Spellcast', value: data.spellcastTrait });
  }
  return stats;
}

export function subclassFeaturesToReadFeatures(
  className: string,
  features: NonNullable<ClassDetailsData['subclassFeatures']>,
  disabledFeatures: readonly string[] | undefined,
  onToggleFeature: ((featureName: string) => void) | undefined,
  unlockState: Record<string, boolean>,
  currentLevel: number
): HeritageReadFeature[] {
  return features.map(f => {
    const featureType = f.type;
    const officiallyUnlocked = isSubclassFeatureUnlocked(
      className,
      f.name,
      featureType,
      unlockState
    );
    const levelGated =
      isSubclassFeatureBelowLevel(currentLevel, featureType, f.level) ||
      (!officiallyUnlocked &&
        (featureType === 'specialization' || featureType === 'mastery'));
    return withFeatureToggle(
      {
        label: subclassFeatureTypeLabel(featureType, f.level),
        name: f.name,
        description: f.description,
        tone: 'secondary',
      },
      disabledFeatures,
      onToggleFeature,
      { levelGated }
    );
  });
}

export function ancestryToReadProps(
  selection: AncestrySelection | null,
  options?: HeritageReadToggleOptions
): HeritageReadPanelProps {
  if (!selection) {
    return { empty: 'No ancestry — tap to choose.' };
  }
  const { disabledFeatures, onToggleFeature } = options ?? {};
  if (selection.mode === 'standard' && selection.ancestry) {
    const a = selection.ancestry;
    return {
      hero: a.name,
      blurb: a.description,
      badges: ancestryInfoBadges(a),
      features: [
        withFeatureToggle(
          {
            label: 'Primary',
            name: a.primaryFeature.name,
            description: a.primaryFeature.description,
            tone: 'primary',
          },
          disabledFeatures,
          onToggleFeature
        ),
        withFeatureToggle(
          {
            label: 'Secondary',
            name: a.secondaryFeature.name,
            description: a.secondaryFeature.description,
            tone: 'secondary',
          },
          disabledFeatures,
          onToggleFeature
        ),
      ],
    };
  }
  if (selection.mode === 'mixed' && selection.mixedAncestry) {
    const m = selection.mixedAncestry;
    return {
      hero: m.name,
      subtitle: `Mixed · ${m.parentAncestries.join(' · ')}`,
      badges: m.parentAncestries,
      features: [
        withFeatureToggle(
          {
            label: 'Primary',
            name: m.primaryFeature.name,
            description: m.primaryFeature.description,
            tone: 'primary',
          },
          disabledFeatures,
          onToggleFeature
        ),
        withFeatureToggle(
          {
            label: 'Secondary',
            name: m.secondaryFeature.name,
            description: m.secondaryFeature.description,
            tone: 'secondary',
          },
          disabledFeatures,
          onToggleFeature
        ),
      ],
    };
  }
  if (selection.mode === 'homebrew' && selection.homebrew) {
    const h = selection.homebrew;
    return {
      hero: h.name,
      subtitle: 'Homebrew',
      blurb: h.description,
      badges: ancestryInfoBadges(h),
      features: [
        withFeatureToggle(
          {
            label: 'Primary',
            name: h.primaryFeature.name,
            description: h.primaryFeature.description,
            tone: 'primary',
          },
          disabledFeatures,
          onToggleFeature
        ),
        withFeatureToggle(
          {
            label: 'Secondary',
            name: h.secondaryFeature.name,
            description: h.secondaryFeature.description,
            tone: 'secondary',
          },
          disabledFeatures,
          onToggleFeature
        ),
      ],
    };
  }
  if (selection.mode === 'custom' && selection.custom) {
    const c = selection.custom;
    return {
      hero: c.name,
      subtitle: 'Custom',
      blurb: c.description,
      badges: ancestryInfoBadges(c),
      features: [
        withFeatureToggle(
          {
            label: 'Primary',
            name: c.primaryFeature.name,
            description: c.primaryFeature.description,
            tone: 'primary',
          },
          disabledFeatures,
          onToggleFeature
        ),
        withFeatureToggle(
          {
            label: 'Secondary',
            name: c.secondaryFeature.name,
            description: c.secondaryFeature.description,
            tone: 'secondary',
          },
          disabledFeatures,
          onToggleFeature
        ),
      ],
    };
  }
  return { empty: 'No ancestry — tap to choose.' };
}

export function communityToReadProps(
  selection: CommunitySelection | null,
  options?: HeritageReadToggleOptions
): HeritageReadPanelProps {
  if (!selection) {
    return { empty: 'No community — tap to choose.' };
  }
  const { disabledFeatures, onToggleFeature } = options ?? {};
  const name =
    selection.mode === 'standard'
      ? selection.community?.name
      : selection.mode === 'homebrew'
        ? selection.homebrew?.name
        : selection.custom?.name;
  const blurb =
    selection.mode === 'standard'
      ? selection.community?.description
      : selection.mode === 'homebrew'
        ? selection.homebrew?.description
        : selection.custom?.description;
  const feature =
    selection.mode === 'standard'
      ? selection.community?.feature
      : selection.mode === 'homebrew'
        ? selection.homebrew?.feature
        : selection.custom?.feature;
  if (!name) return { empty: 'No community — tap to choose.' };
  const commonTraits =
    selection.mode === 'standard'
      ? selection.community?.commonTraits
      : undefined;
  return {
    hero: name,
    subtitle:
      selection.mode === 'standard'
        ? undefined
        : selection.mode === 'homebrew'
          ? 'Homebrew'
          : 'Custom',
    badges: commonTraits?.length ? commonTraits : undefined,
    blurb,
    features: feature
      ? [
          withFeatureToggle(
            {
              label: 'Gift',
              name: feature.name,
              description: feature.description,
              tone: 'community',
            },
            disabledFeatures,
            onToggleFeature
          ),
        ]
      : undefined,
  };
}

export function classSelectionHasSubclass(
  selection: ClassSelection | null
): boolean {
  if (!selection?.className) return false;
  const pairs = selection.classes ?? [
    {
      className: selection.className,
      subclassName: selection.subclassName,
    },
  ];
  return pairs.some(pair => Boolean(pair.subclassName));
}

export function classSelectionToReadProps(
  selection: ClassSelection | null,
  options?: HeritageReadToggleOptions
): HeritageReadPanelProps[] {
  if (!selection?.className) {
    return [{ empty: 'No class — tap to choose.' }];
  }
  const {
    disabledFeatures,
    onToggleFeature,
    unlockedSubclassFeatures,
    currentLevel = 1,
    includeSubclassFeatures = false,
  } = options ?? {};
  const unlockState = buildSubclassUnlockState(unlockedSubclassFeatures);
  const pairs = selection.classes ?? [
    {
      className: selection.className,
      subclassName: selection.subclassName,
      spellcastTrait: selection.spellcastTrait,
    },
  ];

  return pairs.map(pair => {
    const data = buildClassDetailsData(pair, selection);
    const subclassFeatures = includeSubclassFeatures
      ? (data.subclassFeatures ?? [])
      : [];
    return {
      hero: data.className,
      subtitle: selection.isMulticlass ? 'Multiclass entry' : undefined,
      badges: data.domains,
      stats: classDetailsToStats(data),
      blurb: data.description,
      features: [
        ...(data.classFeatures?.map(f =>
          withFeatureToggle(
            {
              label: 'Class feature',
              name: f.name,
              description: f.description,
              tone: 'primary',
            },
            disabledFeatures,
            onToggleFeature
          )
        ) ?? []),
        ...(data.hopeFeature
          ? [
              withFeatureToggle(
                {
                  label: `Hope · ${data.hopeFeature.hopeCost}`,
                  name: data.hopeFeature.name,
                  description: data.hopeFeature.description,
                  tone: 'community',
                },
                disabledFeatures,
                onToggleFeature
              ),
            ]
          : []),
        ...subclassFeaturesToReadFeatures(
          pair.className,
          subclassFeatures,
          disabledFeatures,
          onToggleFeature,
          unlockState,
          currentLevel
        ),
      ],
    };
  });
}

export function subclassSelectionToReadProps(
  selection: ClassSelection | null,
  options?: HeritageReadToggleOptions
): HeritageReadPanelProps[] {
  if (!selection?.className) {
    return [{ empty: 'Pick a class first, then choose a subclass.' }];
  }
  const {
    disabledFeatures,
    onToggleFeature,
    unlockedSubclassFeatures,
    currentLevel = 1,
  } = options ?? {};
  const unlockState = buildSubclassUnlockState(unlockedSubclassFeatures);
  const pairs = selection.classes ?? [
    {
      className: selection.className,
      subclassName: selection.subclassName,
      spellcastTrait: selection.spellcastTrait,
    },
  ];

  return pairs.map(pair => {
    const data = buildClassDetailsData(pair, selection);
    const subclassFeatures = data.subclassFeatures ?? [];
    return {
      hero: data.subclassName || 'No subclass',
      subtitle: data.className,
      badges:
        subclassFeatures.length > 0
          ? subclassFeatureBadges(subclassFeatures)
          : undefined,
      blurb: data.subclassDescription,
      features: subclassFeaturesToReadFeatures(
        pair.className,
        subclassFeatures,
        disabledFeatures,
        onToggleFeature,
        unlockState,
        currentLevel
      ),
      empty: data.subclassName ? undefined : 'No subclass chosen yet.',
    };
  });
}
