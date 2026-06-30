import { useCallback, useMemo, useState } from 'react';

import { RuleDeviationBanner } from '@/components/character-sheet/rule-deviation-banner';
import type { TabProps } from '@/components/character-sheet/types';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import { cn } from '@/lib/utils';

import { useHeritageEditPanel } from './stats-heritage-inline';
import {
  collectSubclassLevelAdvisories,
  toggleDisabledFeature,
} from './stats-heritage-read-utils';
import {
  classSelectionHasSubclass,
  classSelectionToReadProps,
  HeritageReadPanel,
  StatsCompactClassPicker,
  StatsCompactSubclassPicker,
  subclassSelectionToReadProps,
} from './stats-heritage-studio';

function useClassToggleOptions(
  selection: ClassSelection | null,
  unlockedSubclassFeatures: Record<string, string[]>,
  currentLevel: number,
  onChange: (selection: ClassSelection) => void
) {
  return useMemo(() => {
    if (!selection) return undefined;
    return {
      disabledFeatures: selection.disabledFeatures,
      unlockedSubclassFeatures,
      currentLevel,
      onToggleFeature: (featureName: string) => {
        onChange({
          ...selection,
          disabledFeatures: toggleDisabledFeature(
            selection.disabledFeatures,
            featureName
          ),
        });
      },
    };
  }, [currentLevel, onChange, selection, unlockedSubclassFeatures]);
}

export function useStatsClassPanel({
  state,
  handlers,
}: Pick<TabProps, 'state' | 'handlers'>) {
  const [showSubclassFeatures, setShowSubclassFeatures] = useState(false);
  const currentLevel = state.progression.currentLevel;
  const hasSubclass = classSelectionHasSubclass(state.classSelection);

  const commit = useCallback(
    (selection: ClassSelection) => {
      handlers.setClassSelection(selection);
    },
    [handlers]
  );

  const toggleOptions = useClassToggleOptions(
    state.classSelection,
    state.unlockedSubclassFeatures,
    currentLevel,
    handlers.setClassSelection
  );

  const readBlocks = classSelectionToReadProps(state.classSelection, {
    ...toggleOptions,
    includeSubclassFeatures: showSubclassFeatures,
  });

  const advisories = useMemo(
    () =>
      showSubclassFeatures
        ? collectSubclassLevelAdvisories(
            state.classSelection,
            state.unlockedSubclassFeatures,
            currentLevel
          )
        : [],
    [
      currentLevel,
      showSubclassFeatures,
      state.classSelection,
      state.unlockedSubclassFeatures,
    ]
  );

  return useHeritageEditPanel({
    editTitle: 'Choose class',
    editAriaLabel: 'Choose class',
    editLabel: 'Edit class',
    onCommit: commit,
    renderPicker: onPick => (
      <StatsCompactClassPicker
        selection={state.classSelection}
        onPick={onPick}
        requireSubclass={showSubclassFeatures && hasSubclass}
        currentLevel={currentLevel}
        unlockedSubclassFeatures={state.unlockedSubclassFeatures}
      />
    ),
    renderRead: (
      <>
        {hasSubclass ? (
          <div
            className="heritage-read-class-toolbar"
            data-heritage-interactive=""
          >
            <button
              type="button"
              className={cn(
                'heritage-read-subclass-toggle',
                showSubclassFeatures && 'is-active'
              )}
              aria-pressed={showSubclassFeatures}
              onClick={event => {
                event.stopPropagation();
                setShowSubclassFeatures(current => !current);
              }}
            >
              {showSubclassFeatures
                ? 'Hide subclass features'
                : 'Show subclass features'}
            </button>
          </div>
        ) : null}
        {advisories.length > 0 ? (
          <div data-heritage-interactive="" className="mb-2">
            <RuleDeviationBanner
              deviations={advisories.map(advisory => ({
                ...advisory,
                severity: 'warning' as const,
              }))}
            />
          </div>
        ) : null}
        <div className="heritage-read-stack">
          {readBlocks.map((props, index) => (
            <HeritageReadPanel key={`class-read-${index}`} {...props} />
          ))}
        </div>
      </>
    ),
  });
}

export function useStatsSubclassPanel({
  state,
  handlers,
}: Pick<TabProps, 'state' | 'handlers'>) {
  const currentLevel = state.progression.currentLevel;

  const commit = useCallback(
    (selection: ClassSelection) => {
      handlers.setClassSelection(selection);
    },
    [handlers]
  );

  const toggleOptions = useClassToggleOptions(
    state.classSelection,
    state.unlockedSubclassFeatures,
    currentLevel,
    handlers.setClassSelection
  );

  const readBlocks = subclassSelectionToReadProps(
    state.classSelection,
    toggleOptions
  );

  const advisories = useMemo(
    () =>
      collectSubclassLevelAdvisories(
        state.classSelection,
        state.unlockedSubclassFeatures,
        currentLevel
      ),
    [currentLevel, state.classSelection, state.unlockedSubclassFeatures]
  );

  return useHeritageEditPanel({
    editTitle: 'Choose subclass',
    editAriaLabel: 'Choose subclass',
    editLabel: 'Edit subclass',
    onCommit: commit,
    renderPicker: onPick => (
      <StatsCompactSubclassPicker
        selection={state.classSelection}
        onPick={onPick}
        currentLevel={currentLevel}
        unlockedSubclassFeatures={state.unlockedSubclassFeatures}
      />
    ),
    renderRead: (
      <>
        {advisories.length > 0 ? (
          <div data-heritage-interactive="" className="mb-2">
            <RuleDeviationBanner
              deviations={advisories.map(advisory => ({
                ...advisory,
                severity: 'warning' as const,
              }))}
            />
          </div>
        ) : null}
        <div className="heritage-read-stack">
          {readBlocks.map((props, index) => (
            <HeritageReadPanel key={`subclass-read-${index}`} {...props} />
          ))}
        </div>
      </>
    ),
  });
}
