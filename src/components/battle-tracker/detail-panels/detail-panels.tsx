/**
 * Battle tracker detail panels — dispatcher shell.
 *
 * `SelectedItemDetails` routes to the character / adversary / environment
 * detail components, which live in their own files. The blocks they compose
 * (stat/attack/gear/domain) live in the `detail-panel-*-blocks` siblings.
 */
import type {
  AdversaryTracker,
  CharacterTracker,
  EnvironmentTracker,
  TrackerItem,
} from '../types';
import { AdversaryDetails } from './detail-panel-adversary-details';
import { CharacterDetails } from './detail-panel-character-details';
import { EnvironmentDetails } from './detail-panel-environment-details';

export function SelectedItemDetails({
  item,
  useMassiveThreshold,
  onCharacterChange,
  onAdversaryChange,
  onEnvironmentChange,
  fearPool,
  onSpendFear,
}: {
  item: TrackerItem;
  useMassiveThreshold?: boolean;
  onCharacterChange: (
    id: string,
    fn: (c: CharacterTracker) => CharacterTracker
  ) => void;
  onAdversaryChange: (
    id: string,
    fn: (a: AdversaryTracker) => AdversaryTracker
  ) => void;
  onEnvironmentChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
  fearPool?: number;
  onSpendFear?: (cost: number, featureName: string) => void;
}) {
  if (item.kind === 'character') {
    return (
      <CharacterDetails
        item={item}
        useMassiveThreshold={useMassiveThreshold}
        onChange={onCharacterChange}
      />
    );
  }
  if (item.kind === 'adversary') {
    return (
      <AdversaryDetails
        item={item}
        useMassiveThreshold={useMassiveThreshold}
        onChange={onAdversaryChange}
        fearPool={fearPool}
        onSpendFear={onSpendFear}
      />
    );
  }
  return (
    <EnvironmentDetails
      item={item}
      onChange={onEnvironmentChange}
      fearPool={fearPool}
      onSpendFear={onSpendFear}
    />
  );
}
