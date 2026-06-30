import { useCallback, useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import type {
  AncestrySelection,
  CommunitySelection,
} from '@/lib/schemas/identity';

import { useHeritageEditPanel } from './stats-heritage-inline';
import { toggleDisabledFeature } from './stats-heritage-read-utils';
import {
  ancestryPickerResetKey,
  ancestryToReadProps,
  communityToReadProps,
  HeritageReadPanel,
  StatsCompactAncestryPicker,
  StatsCompactCommunityPicker,
} from './stats-heritage-studio';

export function useStatsAncestryPicker({
  state,
  handlers,
}: Pick<TabProps, 'state' | 'handlers'>) {
  const commit = useCallback(
    (selection: AncestrySelection) => {
      handlers.setAncestry(selection);
    },
    [handlers]
  );

  const toggleOptions = useMemo(() => {
    if (!state.ancestry) return undefined;
    return {
      disabledFeatures: state.ancestry.disabledFeatures,
      onToggleFeature: (featureName: string) => {
        handlers.setAncestry({
          ...state.ancestry!,
          disabledFeatures: toggleDisabledFeature(
            state.ancestry!.disabledFeatures,
            featureName
          ),
        });
      },
    };
  }, [handlers, state.ancestry]);

  return useHeritageEditPanel({
    editTitle: 'Choose ancestry',
    editAriaLabel: 'Choose ancestry',
    editLabel: 'Edit ancestry',
    onCommit: commit,
    renderPicker: onPick => (
      <StatsCompactAncestryPicker
        key={ancestryPickerResetKey(state.ancestry)}
        value={state.ancestry}
        onPick={onPick}
      />
    ),
    renderRead: (
      <HeritageReadPanel
        {...ancestryToReadProps(state.ancestry, toggleOptions)}
      />
    ),
  });
}

export function useStatsCommunityPicker({
  state,
  handlers,
}: Pick<TabProps, 'state' | 'handlers'>) {
  const commit = useCallback(
    (selection: CommunitySelection) => {
      handlers.setCommunity(selection);
    },
    [handlers]
  );

  const toggleOptions = useMemo(() => {
    if (!state.community) return undefined;
    return {
      disabledFeatures: state.community.disabledFeatures,
      onToggleFeature: (featureName: string) => {
        handlers.setCommunity({
          ...state.community!,
          disabledFeatures: toggleDisabledFeature(
            state.community!.disabledFeatures,
            featureName
          ),
        });
      },
    };
  }, [handlers, state.community]);

  return useHeritageEditPanel({
    editTitle: 'Choose community',
    editAriaLabel: 'Choose community',
    editLabel: 'Edit community',
    onCommit: commit,
    renderPicker: onPick => (
      <StatsCompactCommunityPicker value={state.community} onPick={onPick} />
    ),
    renderRead: (
      <HeritageReadPanel
        {...communityToReadProps(state.community, toggleOptions)}
      />
    ),
  });
}
