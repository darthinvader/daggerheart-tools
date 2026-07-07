import { Skull, User } from 'lucide-react';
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
import { cn } from '@/lib/utils';

type RosterState = ReturnType<typeof useBattleRosterState>['rosterState'];
type RosterActions = ReturnType<typeof useBattleRosterState>['rosterActions'];

const CARD_FALLBACK = (
  <div className="space-y-2">
    <Skeleton className="h-28 w-full rounded-lg" />
    <Skeleton className="h-28 w-full rounded-lg" />
  </div>
);

export function BattleRosterGrid({
  rosterState,
  rosterActions,
  onEditAdversary,
  onAddCharacterClick,
  onAddAdversaryClick,
  className,
}: {
  rosterState: RosterState;
  rosterActions: RosterActions;
  onEditAdversary: (adversary: AdversaryTracker) => void;
  onAddCharacterClick?: () => void;
  onAddAdversaryClick?: () => void;
  className?: string;
}) {
  const handleSpendFear = useSpendFear(rosterState, rosterActions);

  return (
    <div
      className={cn(
        'battle-roster-grid grid min-h-0 flex-1 gap-4 lg:grid-cols-[1fr_1fr_minmax(300px,380px)]',
        className
      )}
    >
      <RosterColumn
        title="Characters"
        icon={<User className="size-4 text-blue-500" />}
        count={rosterState.characters.length}
        emptyText="No characters in battle"
        emptyAction={
          onAddCharacterClick
            ? { label: 'Add Character', onClick: onAddCharacterClick }
            : undefined
        }
        tone="blue"
      >
        <Suspense fallback={CARD_FALLBACK}>
          {rosterState.characters.map(character => (
            <CharacterCard
              key={character.id}
              character={character}
              isSelected={
                rosterState.selection?.id === character.id &&
                rosterState.selection.kind === 'character'
              }
              isSpotlight={
                rosterState.spotlight?.id === character.id &&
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
        icon={<Skull className="size-4 text-rose-500" />}
        count={rosterState.adversaries.length}
        emptyText="No adversaries in battle"
        emptyAction={
          onAddAdversaryClick
            ? { label: 'Add Adversary', onClick: onAddAdversaryClick }
            : undefined
        }
        tone="rose"
      >
        <Suspense fallback={CARD_FALLBACK}>
          {rosterState.adversaries.map(adversary => (
            <AdversaryCard
              key={adversary.id}
              adversary={adversary}
              isSelected={
                rosterState.selection?.id === adversary.id &&
                rosterState.selection.kind === 'adversary'
              }
              isSpotlight={
                rosterState.spotlight?.id === adversary.id &&
                rosterState.spotlight.kind === 'adversary'
              }
              useMassiveThreshold={rosterState.useMassiveThreshold}
              onSelect={rosterActions.handleSelect}
              onRemove={rosterActions.handleRemove}
              onSpotlight={rosterActions.handleSpotlight}
              onChange={rosterActions.updateAdversary}
              onEdit={onEditAdversary}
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
