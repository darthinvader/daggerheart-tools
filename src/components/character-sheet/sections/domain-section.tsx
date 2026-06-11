import type { TabProps } from '@/components/demo/demo-types';
import { LoadoutDisplay } from '@/components/loadout-selector';

import { SheetFlowSurface } from '../section-layout';
import { useDomainLoadoutPanels } from './domain-loadout-grid';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

/** Build: domain card loadout — active row and vault. */
export function DomainSection(props: TabProps) {
  const tier = props.state.progression.currentTier as
    | '1'
    | '2-4'
    | '5-7'
    | '8-10';
  const classDomains = props.state.classSelection?.domains ?? [
    'Arcana',
    'Codex',
  ];

  const { panels, chrome } = useDomainLoadoutPanels(props);

  const loadout = (
    <LoadoutDisplay
      selection={props.state.loadout}
      onChange={props.handlers.setLoadout}
      classDomains={classDomains}
      tier={tier}
      mode="build"
      hideHeader
      className="sheet-loadout-block"
    />
  );

  const mobile = <SheetFlowSurface>{loadout}</SheetFlowSurface>;

  return (
    <>
      {chrome}
      <SheetSectionGridShell
        sectionId="domain"
        state={props.state}
        handlers={props.handlers}
        panels={panels}
        mobile={mobile}
      />
    </>
  );
}
