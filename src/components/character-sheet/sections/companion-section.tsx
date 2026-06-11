import { useMemo } from 'react';

import { CompanionSection } from '@/components/demo/companion-section';
import type { TabProps } from '@/components/demo/demo-types';

import { CharacterSectionPane } from '../section-layout';
import { CombatPanel } from './combat-panel-ui';
import { useHasCompanionFeature } from './shared';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

/** Build: companion sheet and training — nav hidden unless enabled. */
export function CompanionSheetSection({ state, handlers }: TabProps) {
  const hasCompanionFeature = useHasCompanionFeature(state.classSelection);

  const content = (
    <CompanionSection
      hasCompanionFeature={hasCompanionFeature}
      companionEnabled={state.companionEnabled}
      companion={state.companion}
      setCompanion={handlers.setCompanion}
      setCompanionEnabled={handlers.setCompanionEnabled}
    />
  );

  const panels = useMemo(
    () => ({
      profile: (
        <CombatPanel>
          <CompanionSection
            hasCompanionFeature={hasCompanionFeature}
            companionEnabled={state.companionEnabled}
            companion={state.companion}
            setCompanion={handlers.setCompanion}
            setCompanionEnabled={handlers.setCompanionEnabled}
            variant="profile"
            hideShell
          />
        </CombatPanel>
      ),
      stress: (
        <CombatPanel>
          <CompanionSection
            hasCompanionFeature={hasCompanionFeature}
            companionEnabled={state.companionEnabled}
            companion={state.companion}
            setCompanion={handlers.setCompanion}
            setCompanionEnabled={handlers.setCompanionEnabled}
            variant="stress"
            hideShell
          />
        </CombatPanel>
      ),
      training: (
        <CombatPanel>
          <CompanionSection
            hasCompanionFeature={hasCompanionFeature}
            companionEnabled={state.companionEnabled}
            companion={state.companion}
            setCompanion={handlers.setCompanion}
            setCompanionEnabled={handlers.setCompanionEnabled}
            variant="training"
            hideShell
          />
        </CombatPanel>
      ),
    }),
    [
      hasCompanionFeature,
      state.companion,
      state.companionEnabled,
      handlers.setCompanion,
      handlers.setCompanionEnabled,
    ]
  );

  const mobile = <CharacterSectionPane>{content}</CharacterSectionPane>;

  return (
    <SheetSectionGridShell
      sectionId="companion"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
