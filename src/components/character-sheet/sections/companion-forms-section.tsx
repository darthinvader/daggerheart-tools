import { BeastformSection } from '@/components/beastform/beastform-section';
import { CompanionSection } from '@/components/demo/companion-section';
import type { TabProps } from '@/components/demo/demo-types';

import { CharacterSectionPane } from '../section-layout';
import { useHasCompanionFeature } from './shared';

export function CompanionFormsSection({ state, handlers }: TabProps) {
  const hasCompanionFeature = useHasCompanionFeature(state.classSelection);

  return (
    <CharacterSectionPane>
      <CompanionSection
        hasCompanionFeature={hasCompanionFeature}
        companionEnabled={state.companionEnabled}
        companion={state.companion}
        setCompanion={handlers.setCompanion}
        setCompanionEnabled={handlers.setCompanionEnabled}
      />
      <BeastformSection state={state} handlers={handlers} />
    </CharacterSectionPane>
  );
}
