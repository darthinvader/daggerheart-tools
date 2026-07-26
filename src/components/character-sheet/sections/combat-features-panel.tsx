import { useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import type { FeatureUnlockState } from '@/components/class-selector/class-details/types';
import { getClassByName, getSubclassByName } from '@/lib/data/classes/lookup';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import type {
  AncestrySelection,
  CommunitySelection,
} from '@/lib/schemas/identity';

import { useCombatPanelSortedItems } from './combat-item-order-context';
import {
  CombatEmpty,
  CombatFlowList,
  CombatFlowRow,
  CombatPanel,
} from './combat-panel-ui';

function toggleDisabledFeature(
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

function buildUnlockState(
  unlockedSubclassFeatures: Record<string, string[]>
): FeatureUnlockState {
  const state: FeatureUnlockState = {};
  for (const [key, features] of Object.entries(unlockedSubclassFeatures)) {
    const [clsName] = key.split(':');
    for (const featureName of features) {
      state[`${clsName}:${featureName}`] = true;
    }
  }
  return state;
}

type FeatureRow = {
  key: string;
  badge: string;
  name: string;
  description: string;
  meta?: string;
  active: boolean;
  locked?: boolean;
  onToggle?: () => void;
};

function FeatureList({
  items,
  className,
  variant = 'grid',
}: {
  items: FeatureRow[];
  className?: string;
  variant?: 'list' | 'single' | 'grid';
}) {
  const { sortedItems, getReorderProps } = useCombatPanelSortedItems(
    items,
    item => item.key,
    { filter: item => item.active && !item.locked }
  );

  if (sortedItems.length === 0) return null;

  return (
    <CombatPanel className={className}>
      <CombatFlowList variant={variant} itemCount={sortedItems.length}>
        {sortedItems.map((item, index) => (
          <CombatFlowRow
            key={item.key}
            itemKey={item.key}
            name={item.name}
            meta={[item.badge, item.meta].filter(Boolean).join(' · ')}
            description={item.description}
            tone="feature"
            {...getReorderProps(item.key, index)}
          />
        ))}
      </CombatFlowList>
    </CombatPanel>
  );
}

interface PairFeatures {
  classFeatures: ReadonlyArray<{ name: string; description: string }>;
  hopeFeature?: { name: string; description: string };
  subclassFeatures: ReadonlyArray<{
    name: string;
    description: string;
    type?: string;
  }>;
}

function resolvePairFeatures(
  selection: ClassSelection,
  subclassName: string,
  className: string
): PairFeatures {
  if (selection.isHomebrew && selection.homebrewClass) {
    const subclass = selection.homebrewClass.subclasses.find(
      s => s.name === subclassName
    );
    return {
      classFeatures: selection.homebrewClass.classFeatures ?? [],
      hopeFeature: selection.homebrewClass.hopeFeature,
      subclassFeatures: subclass?.features ?? [],
    };
  }
  const gameClass = getClassByName(className);
  const subclass = getSubclassByName(className, subclassName);
  return {
    classFeatures: gameClass?.classFeatures ?? [],
    hopeFeature: gameClass?.hopeFeature,
    subclassFeatures: subclass?.features ?? [],
  };
}

function toToggleRow(
  keyPrefix: string,
  badge: string,
  className: string,
  feature: { name: string; description: string },
  disabledFeatures: Set<string>,
  onToggle: (name: string) => void
): FeatureRow {
  return {
    key: `${keyPrefix}:${className}:${feature.name}`,
    badge,
    name: feature.name,
    description: feature.description,
    active: !disabledFeatures.has(feature.name),
    onToggle: () => onToggle(feature.name),
  };
}

function toSubclassRow(
  className: string,
  feature: { name: string; description: string; type?: string },
  unlockState: FeatureUnlockState,
  disabledFeatures: Set<string>,
  onToggle: (name: string) => void
): FeatureRow {
  const featureType = feature.type ?? 'foundation';
  const isUnlocked =
    unlockState[`${className}:${feature.name}`] ?? featureType === 'foundation';

  return {
    key: `sub:${className}:${feature.name}`,
    badge: featureType.slice(0, 3),
    name: feature.name,
    description: feature.description,
    meta: isUnlocked ? undefined : 'Locked',
    active: !disabledFeatures.has(feature.name),
    locked: !isUnlocked,
    onToggle: isUnlocked ? () => onToggle(feature.name) : undefined,
  };
}

function getClassFeatureItems(
  selection: ClassSelection,
  unlockState: FeatureUnlockState,
  disabledFeatures: Set<string>,
  onToggle: (name: string) => void
): FeatureRow[] {
  const rows: FeatureRow[] = [];
  const pairs =
    selection.classes ??
    ([
      {
        className: selection.className,
        subclassName: selection.subclassName,
        spellcastTrait: selection.spellcastTrait,
      },
    ] as const);

  for (const pair of pairs) {
    const { classFeatures, hopeFeature, subclassFeatures } =
      resolvePairFeatures(selection, pair.subclassName, pair.className);

    for (const feature of classFeatures) {
      rows.push(
        toToggleRow(
          'class',
          'Class',
          pair.className,
          feature,
          disabledFeatures,
          onToggle
        )
      );
    }

    if (hopeFeature) {
      rows.push(
        toToggleRow(
          'hope',
          'Hope',
          pair.className,
          hopeFeature,
          disabledFeatures,
          onToggle
        )
      );
    }

    for (const feature of subclassFeatures) {
      rows.push(
        toSubclassRow(
          pair.className,
          feature,
          unlockState,
          disabledFeatures,
          onToggle
        )
      );
    }
  }

  return rows;
}

function getAncestryItems(
  selection: NonNullable<AncestrySelection>,
  disabledFeatures: Set<string>,
  onToggle: (name: string) => void
): FeatureRow[] {
  const features =
    selection.mode === 'standard'
      ? [
          { badge: 'Primary', ...selection.ancestry.primaryFeature },
          { badge: 'Secondary', ...selection.ancestry.secondaryFeature },
        ]
      : selection.mode === 'mixed'
        ? [
            { badge: 'Primary', ...selection.mixedAncestry.primaryFeature },
            { badge: 'Secondary', ...selection.mixedAncestry.secondaryFeature },
          ]
        : selection.mode === 'homebrew'
          ? [
              { badge: 'Primary', ...selection.homebrew.primaryFeature },
              { badge: 'Secondary', ...selection.homebrew.secondaryFeature },
            ]
          : [
              { badge: 'Primary', ...selection.custom.primaryFeature },
              { badge: 'Secondary', ...selection.custom.secondaryFeature },
            ];

  return features.map(feature => ({
    key: feature.name,
    badge: feature.badge,
    name: feature.name,
    description: feature.description,
    active: !disabledFeatures.has(feature.name),
    onToggle: () => onToggle(feature.name),
  }));
}

function getCommunityItem(
  selection: NonNullable<CommunitySelection>,
  disabledFeatures: Set<string>,
  onToggle: () => void
): FeatureRow | null {
  const feature =
    selection.mode === 'standard'
      ? {
          communityName: selection.community.name,
          ...selection.community.feature,
        }
      : selection.mode === 'homebrew'
        ? {
            communityName: selection.homebrew.name || 'Community',
            ...selection.homebrew.feature,
          }
        : {
            communityName: selection.custom.name || 'Community',
            ...selection.custom.feature,
          };

  if (!feature?.name) return null;

  return {
    key: feature.name,
    badge: feature.communityName,
    name: feature.name,
    description: feature.description,
    active: !disabledFeatures.has(feature.name),
    onToggle,
  };
}

export function CombatClassFeaturesPanel({ state, handlers }: TabProps) {
  const selection = state.classSelection;
  const unlockState = useMemo(
    () => buildUnlockState(state.unlockedSubclassFeatures),
    [state.unlockedSubclassFeatures]
  );
  const disabledFeatures = useMemo(
    () => new Set(selection?.disabledFeatures ?? []),
    [selection?.disabledFeatures]
  );

  const handleToggle = (featureName: string) => {
    if (!selection) return;
    handlers.setClassSelection({
      ...selection,
      disabledFeatures: toggleDisabledFeature(
        selection.disabledFeatures,
        featureName
      ),
    });
  };

  if (!selection?.className) {
    return (
      <CombatPanel>
        <CombatEmpty title="No class selected" />
      </CombatPanel>
    );
  }

  const items = getClassFeatureItems(
    selection,
    unlockState,
    disabledFeatures,
    handleToggle
  );

  const activeItems = items.filter(item => item.active && !item.locked);

  if (activeItems.length === 0) {
    return (
      <CombatPanel>
        <CombatEmpty title="No active class features" />
      </CombatPanel>
    );
  }

  return (
    <FeatureList
      items={items}
      className="combat-class-features-panel"
      variant="grid"
    />
  );
}

export function CombatAncestryFeaturesPanel({ state, handlers }: TabProps) {
  const selection = state.ancestry;
  const disabledFeatures = useMemo(
    () => new Set(selection?.disabledFeatures ?? []),
    [selection?.disabledFeatures]
  );

  if (!selection) {
    return (
      <CombatPanel>
        <CombatEmpty title="No ancestry selected" />
      </CombatPanel>
    );
  }

  const items = getAncestryItems(selection, disabledFeatures, featureName => {
    handlers.setAncestry({
      ...selection,
      disabledFeatures: toggleDisabledFeature(
        selection.disabledFeatures,
        featureName
      ),
    });
  });

  const activeItems = items.filter(item => item.active);

  if (activeItems.length === 0) {
    return (
      <CombatPanel>
        <CombatEmpty title="No active ancestry features" />
      </CombatPanel>
    );
  }

  return (
    <FeatureList
      items={items}
      className="combat-ancestry-features-panel"
      variant="grid"
    />
  );
}

export function CombatCommunityFeaturesPanel({ state, handlers }: TabProps) {
  const selection = state.community;
  const disabledFeatures = useMemo(
    () => new Set(selection?.disabledFeatures ?? []),
    [selection?.disabledFeatures]
  );

  if (!selection) {
    return (
      <CombatPanel>
        <CombatEmpty title="No community selected" />
      </CombatPanel>
    );
  }

  const item = getCommunityItem(selection, disabledFeatures, () => {
    const feature =
      selection.mode === 'standard'
        ? selection.community.feature
        : selection.mode === 'homebrew'
          ? selection.homebrew.feature
          : selection.custom.feature;
    handlers.setCommunity({
      ...selection,
      disabledFeatures: toggleDisabledFeature(
        selection.disabledFeatures,
        feature.name
      ),
    });
  });

  if (!item || !item.active) {
    return (
      <CombatPanel>
        <CombatEmpty title="No active community feature" />
      </CombatPanel>
    );
  }

  return (
    <FeatureList
      items={[item]}
      className="combat-community-features-panel"
      variant="grid"
    />
  );
}
