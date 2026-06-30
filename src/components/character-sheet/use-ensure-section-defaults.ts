import { useEffect } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { DEFAULT_COMPANION_STATE } from '@/components/companion/types';

/** Seed an empty companion when the build section is active. */
export function useEnsureCompanionDefault(
  enabled: boolean,
  companion: TabProps['state']['companion'],
  setCompanion: TabProps['handlers']['setCompanion']
) {
  useEffect(() => {
    if (!enabled || companion) return;
    setCompanion(DEFAULT_COMPANION_STATE);
  }, [companion, enabled, setCompanion]);
}
