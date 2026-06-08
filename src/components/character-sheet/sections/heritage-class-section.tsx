import type { TabProps } from '@/components/demo/demo-types';
import { AncestryClassGrid } from '@/components/demo/tabs/overview-grids';

import { CharacterSectionPane } from '../section-layout';

/** Heritage & class selection — abilities live in Gear. */
export function HeritageClassSection({ state, handlers }: TabProps) {
  return (
    <CharacterSectionPane>
      <AncestryClassGrid state={state} handlers={handlers} buildMode />
    </CharacterSectionPane>
  );
}
