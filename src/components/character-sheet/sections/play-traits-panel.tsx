import { useCallback } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { TraitsDisplay } from '@/components/traits/traits-display';

import { usePlayModifiers } from './play-utils';

interface PlayTraitsPanelProps extends TabProps {
  /** Denser trait grid for nested play zones */
  compact?: boolean;
}

/** At-table traits — rolls and marks only; scores edit in Stats build. */
export function PlayTraitsPanel({
  state,
  handlers,
  compact = false,
}: PlayTraitsPanelProps) {
  const { traitModifiersWithBeastform } = usePlayModifiers(state);

  const handleRollHopeChange = useCallback(
    (delta: number) => {
      handlers.setHopeWithScars({
        ...state.hopeWithScars,
        current: Math.min(
          state.hopeWithScars.max,
          state.hopeWithScars.current + delta
        ),
      });
    },
    [handlers, state.hopeWithScars]
  );

  const handleSpendHope = useCallback(
    (amount: number) => {
      handlers.setHopeWithScars({
        ...state.hopeWithScars,
        current: Math.max(0, state.hopeWithScars.current - amount),
      });
    },
    [handlers, state.hopeWithScars]
  );

  return (
    <div className="play-traits-panel flex flex-col gap-2">
      <TraitsDisplay
        traits={state.traits}
        onChange={handlers.setTraits}
        playMode
        compact={compact}
        hideHeader
        equipmentModifiers={traitModifiersWithBeastform}
        currentHope={state.hopeWithScars.current}
        experiences={state.experiences.items}
        onHopeChange={handleRollHopeChange}
        onSpendHope={handleSpendHope}
      />
    </div>
  );
}
