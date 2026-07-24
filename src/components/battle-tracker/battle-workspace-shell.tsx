import { type ReactNode, useState } from 'react';

import type { UndoActions } from '@/lib/undo';

import { BattleRosterGrid } from './battle-roster-grid';
import {
  BattleToolsToggle,
  BattleWorkspaceToolbar,
  type BattleWorkspaceToolbarProps,
} from './battle-workspace-toolbar';
import { GMResourcesBar } from './gm-resources-bar';
import type { AdversaryTracker, EnvironmentTracker } from './types';
import { useBattleShortcuts } from './use-battle-shortcuts';
import type { useBattleRosterState } from './use-battle-tracker-state';

type RosterState = ReturnType<typeof useBattleRosterState>['rosterState'];
type RosterActions = ReturnType<typeof useBattleRosterState>['rosterActions'];

export function BattleWorkspaceShell({
  toolbar,
  rosterState,
  rosterActions,
  undoActions,
  onEditAdversary,
  onAddEnvironment,
  onEditEnvironment,
  onReduceAllCountdowns,
  onAddCharacter,
  onAddAdversary,
  children,
}: {
  toolbar: BattleWorkspaceToolbarProps;
  rosterState: RosterState;
  rosterActions: RosterActions;
  undoActions?: UndoActions;
  onEditAdversary: (adversary: AdversaryTracker) => void;
  onAddEnvironment: () => void;
  onEditEnvironment: (env: EnvironmentTracker) => void;
  onReduceAllCountdowns: () => void;
  onAddCharacter: () => void;
  onAddAdversary: () => void;
  children?: ReactNode;
}) {
  const [toolsOpen, setToolsOpen] = useState(
    toolbar.status === 'active' || toolbar.status === 'paused'
  );

  useBattleShortcuts({
    onFearDelta: delta =>
      rosterActions.setFearPool(Math.max(0, rosterState.fearPool + delta)),
    onTickCountdowns: onReduceAllCountdowns,
  });

  return (
    <div className="battle-shell flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="battle-shell__header shrink-0 px-2 pt-1 sm:px-3">
        <BattleWorkspaceToolbar {...toolbar} />
        <BattleToolsToggle open={toolsOpen} onOpenChange={setToolsOpen} />
        {toolsOpen ? (
          <div className="battle-shell__tools pb-1">
            <GMResourcesBar
              className="battle-shell__tools-bar"
              characterCount={rosterState.characters.length}
              environments={rosterState.environments}
              adversaries={rosterState.adversaries}
              fearPool={rosterState.fearPool}
              maxFear={rosterState.maxFear}
              selection={rosterState.selection}
              spotlight={rosterState.spotlight}
              useMassiveThreshold={rosterState.useMassiveThreshold}
              undoActions={undoActions}
              onFearChange={rosterActions.setFearPool}
              onUseMassiveThresholdChange={rosterActions.setUseMassiveThreshold}
              onAddEnvironment={onAddEnvironment}
              onSelectEnvironment={rosterActions.handleSelect}
              onRemoveEnvironment={rosterActions.handleRemove}
              onSpotlightEnvironment={rosterActions.handleSpotlight}
              onEditEnvironment={onEditEnvironment}
              onEnvironmentChange={rosterActions.updateEnvironment}
              onAdversaryChange={rosterActions.updateAdversary}
              onReduceAllCountdowns={onReduceAllCountdowns}
            />
          </div>
        ) : null}
      </header>

      <BattleRosterGrid
        rosterState={rosterState}
        rosterActions={rosterActions}
        onEditAdversary={onEditAdversary}
        onAddCharacterClick={onAddCharacter}
        onAddAdversaryClick={onAddAdversary}
        className="min-h-0 flex-1"
      />

      {children}
    </div>
  );
}
