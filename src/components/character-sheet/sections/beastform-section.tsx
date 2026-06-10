import { BeastformSection } from '@/components/beastform';
import type { TabProps } from '@/components/demo/demo-types';
import { useCompactSheet } from '@/hooks/use-compact-sheet';

import { CharacterSectionPane } from '../section-layout';

/** Build: beastform setup — nav hidden unless enabled. */
export function BeastformSheetSection({ state, handlers }: TabProps) {
  const isCompact = useCompactSheet();

  const content = <BeastformSection state={state} handlers={handlers} />;

  if (isCompact) {
    return <CharacterSectionPane>{content}</CharacterSectionPane>;
  }

  return <div className="sheet-section sheet-section-beastform">{content}</div>;
}
