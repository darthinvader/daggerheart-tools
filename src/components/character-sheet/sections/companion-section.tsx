import { CompanionSection } from '@/components/demo/companion-section';
import type { TabProps } from '@/components/demo/demo-types';
import { useCompactSheet } from '@/hooks/use-compact-sheet';

import { CharacterSectionPane } from '../section-layout';
import { useHasCompanionFeature } from './shared';

/** Build: companion sheet and training — nav hidden unless enabled. */
export function CompanionSheetSection({ state, handlers }: TabProps) {
  const isCompact = useCompactSheet();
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

  if (isCompact) {
    return <CharacterSectionPane>{content}</CharacterSectionPane>;
  }

  return <div className="sheet-section sheet-section-companion">{content}</div>;
}
