import { BattleRosterGrid } from '@/components/battle-tracker/battle-roster-grid';
/**
 * Campaign battle route — three-column roster layout.
 */
import type { AdversaryTracker } from '@/components/battle-tracker/types';
import type { useBattleRosterState } from '@/components/battle-tracker/use-battle-tracker-state';

export function BattleRosterLayout({
  rosterState,
  rosterActions,
  setEditingAdversary,
  onAddCharacterClick,
  onAddAdversaryClick,
}: {
  rosterState: ReturnType<typeof useBattleRosterState>['rosterState'];
  rosterActions: ReturnType<typeof useBattleRosterState>['rosterActions'];
  setEditingAdversary: (value: AdversaryTracker | null) => void;
  onAddCharacterClick?: () => void;
  onAddAdversaryClick?: () => void;
}) {
  return (
    <BattleRosterGrid
      rosterState={rosterState}
      rosterActions={rosterActions}
      onEditAdversary={setEditingAdversary}
      onAddCharacterClick={onAddCharacterClick}
      onAddAdversaryClick={onAddAdversaryClick}
    />
  );
}
