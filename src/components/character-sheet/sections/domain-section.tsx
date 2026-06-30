import type { TabProps } from '@/components/character-sheet/types';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { DOMAIN_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import {
  DomainActiveLoadoutPanel,
  DomainVaultLoadoutPanel,
  useDomainLoadoutPanels,
} from './domain-loadout-grid';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const DOMAIN_GRID = getSectionGridConfig('domain');

const DOMAIN_RAIL = [
  { id: DOMAIN_ZONES.active, label: DOMAIN_GRID.labels.active },
  { id: DOMAIN_ZONES.vault, label: DOMAIN_GRID.labels.vault },
] as const;

/** Build: domain card loadout — active row and vault. */
export function DomainSection(props: TabProps) {
  const {
    panels,
    model,
    studio,
    onEditActive,
    onEditVault,
    classDomains,
    level,
  } = useDomainLoadoutPanels(props);

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...DOMAIN_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={DOMAIN_ZONES.active}
          title={DOMAIN_GRID.labels.active}
          hint={DOMAIN_GRID.hints.active}
          variant="lite"
          defaultOpen
        >
          <DomainActiveLoadoutPanel
            model={model}
            studio={studio}
            onEditActive={onEditActive}
            surface="flow"
            classDomains={classDomains}
            level={level}
          />
        </SheetFlowZone>
        <SheetFlowZone
          id={DOMAIN_ZONES.vault}
          title={DOMAIN_GRID.labels.vault}
          hint={DOMAIN_GRID.hints.vault}
          variant="lite"
        >
          <DomainVaultLoadoutPanel
            model={model}
            studio={studio}
            onEditVault={onEditVault}
            surface="flow"
            classDomains={classDomains}
            level={level}
          />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="domain"
      state={props.state}
      handlers={props.handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
