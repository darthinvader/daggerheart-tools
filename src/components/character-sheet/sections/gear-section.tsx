import { ClassDisplay } from '@/components/class-selector';
import type { TabProps } from '@/components/demo/demo-types';
import { LoadoutDisplay } from '@/components/loadout-selector';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { EquipmentItemsSection } from './equipment-items-section';

const GEAR_GROUPS = [
  { id: 'gear-kit', label: 'Kit' },
  { id: 'loadout-active', label: 'Active' },
  { id: 'loadout-vault', label: 'Vault' },
  { id: 'gear-abilities', label: 'Abilities' },
] as const;

export function GearSection(props: TabProps) {
  const tier = props.state.progression.currentTier as
    | '1'
    | '2-4'
    | '5-7'
    | '8-10';
  const classDomains = props.state.classSelection?.domains ?? [
    'Arcana',
    'Codex',
  ];

  return (
    <SheetFlowSurface>
      <SheetFlowRail items={[...GEAR_GROUPS]} />
      <SheetFlowZones>
        <SheetFlowZone
          id="gear-kit"
          title="Equipment & inventory"
          hint="Gold, weapons, armor, and carried items — edit your kit here, not in combat"
          defaultOpen
        >
          <EquipmentItemsSection {...props} />
        </SheetFlowZone>
        <LoadoutDisplay
          selection={props.state.loadout}
          onChange={props.handlers.setLoadout}
          classDomains={classDomains}
          tier={tier}
          mode="build"
          hideHeader
          className="sheet-loadout-block"
        />
        <SheetFlowZone
          id="gear-abilities"
          title="Class abilities"
          hint="Reference and toggle class features from your build"
        >
          <ClassDisplay
            selection={props.state.classSelection}
            onChange={props.handlers.setClassSelection}
            unlockedSubclassFeatures={props.state.unlockedSubclassFeatures}
            abilitiesOnly
            buildMode
          />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );
}
