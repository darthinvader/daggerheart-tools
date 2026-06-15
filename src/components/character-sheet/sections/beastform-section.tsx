import { useMemo } from 'react';

import { BeastformSection } from '@/components/beastform/beastform-section';
import type { TabProps } from '@/components/demo/demo-types';

import { CharacterSectionPane } from '../section-layout';
import {
  BeastformActivePanel,
  BeastformControlsPanel,
} from './beastform-grid-panels';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

/** Build: beastform setup — nav hidden unless enabled. */
export function BeastformSheetSection({ state, handlers }: TabProps) {
  const content = <BeastformSection state={state} handlers={handlers} />;

  const panels = useMemo(
    () => ({
      controls: (
        <CombatPanel>
          <BeastformControlsPanel state={state} handlers={handlers} />
        </CombatPanel>
      ),
      'active-form': (
        <CombatPanel>
          <BeastformActivePanel state={state} handlers={handlers} />
        </CombatPanel>
      ),
    }),
    [state, handlers]
  );

  const mobile = <CharacterSectionPane>{content}</CharacterSectionPane>;

  return (
    <SheetSectionGridShell
      sectionId="beastform"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
