/**
 * Campaign battle route — three-column roster layout.
 *
 * Characters + Adversaries columns (lazy cards) + the detail sidebar with
 * spotlight/roll history and fear-spend wiring.
 */
import { Swords, User } from 'lucide-react';
import { Suspense } from 'react';

import { DetailSidebar } from '@/components/battle-tracker/detail-sidebar';
import {
  AdversaryCard,
  CharacterCard,
} from '@/components/battle-tracker/roster-cards-lazy';
import { RosterColumn } from '@/components/battle-tracker/roster-column';
import type { AdversaryTracker } from '@/components/battle-tracker/types';
import type { useBattleRosterState } from '@/components/battle-tracker/use-battle-tracker-state';
import { useSpendFear } from '@/components/battle-tracker/use-spend-fear';
import { Skeleton } from '@/components/ui/skeleton';

const CARD_FALLBACK = (
  <div className="space-y-2">
    <Skeleton className="h-28 w-full rounded-lg" />
    <Skeleton className="h-28 w-full rounded-lg" />
  </div>
);

export function BattleRosterLayout({
  rosterState,
  rosterActions,
  setEditingAdversary,
}: {
  rosterState: ReturnType<typeof useBattleRosterState>['rosterState'];
  rosterActions: ReturnType<typeof useBattleRosterState>['rosterActions'];
  setEditingAdversary: (value: AdversaryTracker | null) => void;
}) {
  const handleSpendFear = useSpendFear(rosterState, rosterActions);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1fr_minmax(320px,400px)]">
      <RosterColumn
        title="Characters"
        icon={<User className="size-4" />}
        count={rosterState.characters.length}
        emptyText="No characters added"
      >
        <Suspense fallback={CARD_FALLBACK}>
          {rosterState.characters.map(char => (
            <CharacterCard
              key={char.id}
              character={char}
              isSelected={
                rosterState.selection?.id === char.id &&
                rosterState.selection.kind === 'character'
              }
              isSpotlight={
                rosterState.spotlight?.id === char.id &&
                rosterState.spotlight.kind === 'character'
              }
              useMassiveThreshold={rosterState.useMassiveThreshold}
              onSelect={rosterActions.handleSelect}
              onRemove={rosterActions.handleRemove}
              onSpotlight={rosterActions.handleSpotlight}
              onChange={rosterActions.updateCharacter}
            />
          ))}
        </Suspense>
      </RosterColumn>

      <RosterColumn
        title="Adversaries"
        icon={<Swords className="size-4" />}
        count={rosterState.adversaries.length}
        emptyText="No adversaries added"
      >
        <Suspense fallback={CARD_FALLBACK}>
          {rosterState.adversaries.map(adv => (
            <AdversaryCard
              key={adv.id}
              adversary={adv}
              isSelected={
                rosterState.selection?.id === adv.id &&
                rosterState.selection.kind === 'adversary'
              }
              isSpotlight={
                rosterState.spotlight?.id === adv.id &&
                rosterState.spotlight.kind === 'adversary'
              }
              useMassiveThreshold={rosterState.useMassiveThreshold}
              onSelect={rosterActions.handleSelect}
              onRemove={rosterActions.handleRemove}
              onSpotlight={rosterActions.handleSpotlight}
              onChange={rosterActions.updateAdversary}
              onEdit={setEditingAdversary}
            />
          ))}
        </Suspense>
      </RosterColumn>

      <DetailSidebar
        item={rosterState.selectedItem}
        spotlight={rosterState.spotlight}
        spotlightHistory={rosterState.spotlightHistory}
        spotlightHistoryTimeline={rosterState.spotlightHistoryTimeline}
        rollHistory={rosterState.rollHistory}
        currentRound={rosterState.currentRound}
        characters={rosterState.characters}
        adversaries={rosterState.adversaries}
        environments={rosterState.environments}
        useMassiveThreshold={rosterState.useMassiveThreshold}
        fearPool={rosterState.fearPool}
        onSpendFear={handleSpendFear}
        onClearSpotlight={() => rosterActions.setSpotlight(null)}
        onSetSpotlight={rosterActions.setSpotlight}
        onClearSpotlightHistoryTimeline={
          rosterActions.clearSpotlightHistoryTimeline
        }
        onClearRollHistory={rosterActions.clearRollHistory}
        onCharacterChange={rosterActions.updateCharacter}
        onAdversaryChange={rosterActions.updateAdversary}
        onEnvironmentChange={rosterActions.updateEnvironment}
      />
    </div>
  );
}
