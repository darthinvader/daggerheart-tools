import type { TabProps } from '@/components/demo/demo-types';

import { CharacterSectionPane } from '../section-layout';
import { PlayStatusPanel } from './play-status-panel';

export function StatusBonusesSection({ state, handlers }: TabProps) {
  return (
    <CharacterSectionPane>
      <PlayStatusPanel state={state} handlers={handlers} />
    </CharacterSectionPane>
  );
}
