import type { TabProps } from '@/components/demo/demo-types';
import { LoadoutDisplay } from '@/components/loadout-selector';
import { useCompactSheet } from '@/hooks/use-compact-sheet';

import { SheetFlowSurface } from '../section-layout';

/** Build: domain card loadout — active row and vault. */
export function DomainSection(props: TabProps) {
  const isCompact = useCompactSheet();
  const tier = props.state.progression.currentTier as
    | '1'
    | '2-4'
    | '5-7'
    | '8-10';
  const classDomains = props.state.classSelection?.domains ?? [
    'Arcana',
    'Codex',
  ];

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

  if (isCompact) {
    return <SheetFlowSurface>{loadout}</SheetFlowSurface>;
  }

  return <div className="sheet-section sheet-section-domain">{loadout}</div>;
}
