import { CharacterHeroBanner } from '@/components/character-sheet/character-hero-banner';
import type { TabProps } from '@/components/demo/demo-types';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CompanionFormsSection } from './companion-forms-section';
import { HeritageClassSection } from './heritage-class-section';
import { IdentityStorySection } from './identity-story-section';
import { ProgressionSection } from './progression-section';

const CHARACTER_GROUPS = [
  { id: 'char-heritage', label: 'Heritage' },
  { id: 'char-identity', label: 'Identity' },
  { id: 'char-progression', label: 'Progression' },
  { id: 'char-companion', label: 'Companion' },
] as const;

export function CharacterBuildSection(props: TabProps) {
  return (
    <SheetFlowSurface>
      <CharacterHeroBanner
        state={props.state}
        variant="compact"
        className="mb-1"
      />
      <SheetFlowRail items={[...CHARACTER_GROUPS]} />
      <SheetFlowZones>
        <SheetFlowZone
          id="char-heritage"
          title="Heritage & class"
          hint="Ancestry, community, class, and subclass — full pickers like character creation"
          defaultOpen
        >
          <HeritageClassSection {...props} />
        </SheetFlowZone>
        <SheetFlowZone
          id="char-identity"
          title="Identity"
          hint="Name, story, connections, and portrait — all wizard fields inline"
        >
          <IdentityStorySection {...props} />
        </SheetFlowZone>
        <SheetFlowZone
          id="char-progression"
          title="Progression"
          hint="Level, tier, experiences, level history, and custom features"
        >
          <ProgressionSection {...props} />
        </SheetFlowZone>
        <SheetFlowZone
          id="char-companion"
          title="Companion & forms"
          hint="Companion sheet and beastform tracking"
        >
          <CompanionFormsSection {...props} />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );
}
