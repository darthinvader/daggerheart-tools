import type { CoreScoresState } from '@/components/core-scores';
import type { CoreScoresAutoContext } from '@/components/core-scores/core-scores-display';

import { BuildCoreScoresEditor } from './build-combat-editors';

/** Inline evasion and proficiency editor for Stats build. */
export function BuildCoreScoresZone({
  scores,
  onChange,
  autoContext,
}: {
  scores: CoreScoresState;
  onChange: (scores: CoreScoresState) => void;
  autoContext?: CoreScoresAutoContext;
}) {
  return (
    <BuildCoreScoresEditor
      scores={scores}
      onChange={onChange}
      autoContext={autoContext}
    />
  );
}
