import type { ReactNode } from 'react';

import { BeastformPanel } from '@/components/beastform/beastform-panel';
import type { TabProps } from '@/components/demo/demo-types';
import type { usePlayLoadoutHandlers } from '@/components/loadout-selector/use-play-loadout-handlers';
import { QuickBeastformStrip } from '@/components/quick-view/quick-beastform-strip';
import { QuickCompanionInfo } from '@/components/quick-view/quick-companion-info';
import { useBeastformActions, useBeastformState } from '@/hooks/use-beastform';
import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';

import { CombatActionsPanel } from './combat-actions-panel';
import { CombatBattleScoresPanel } from './combat-battle-scores-panel';
import { CombatExperiencesPanel } from './combat-experiences-panel';
import {
  CombatAncestryFeaturesPanel,
  CombatClassFeaturesPanel,
  CombatCommunityFeaturesPanel,
} from './combat-features-panel';
import {
  CombatEquipmentPanel,
  CombatItemsPanel,
  CombatLoadoutPanel,
} from './combat-gear-panels';
import { CombatEmpty, CombatPanel } from './combat-panel-ui';
import { CombatTraitsPanel } from './combat-traits-panel';
import { CombatVitalsPanel } from './combat-vitals-panel';
import { PlayStatusPanel } from './play-status-panel';

interface CombatGridPanelsProps extends TabProps {
  bonusHopeSlots: number;
  onResourcesChange: TabProps['handlers']['setResources'];
  gameActionsCallbacks: {
    onStressChange: (newStress: number) => void;
    onHopeChange: (newHope: number) => void;
    onTagTeamUsed: () => void;
  };
  playLoadout: ReturnType<typeof usePlayLoadoutHandlers>;
  tier: '1' | '2-4' | '5-7' | '8-10';
  classDomains: string[];
  showCompanion: boolean;
  showBeastform: boolean;
}

function CombatCompanionPanel({
  state,
  handlers,
}: {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
}) {
  if (!state.companion) {
    return (
      <CombatPanel>
        <CombatEmpty
          title="No companion"
          hint="Set up in the Companion section."
        />
      </CombatPanel>
    );
  }
  return (
    <CombatPanel className="combat-companion-panel">
      <QuickCompanionInfo
        companion={state.companion}
        onChange={handlers.setCompanion}
      />
    </CombatPanel>
  );
}

function CombatBeastformPanel({
  state,
  handlers,
}: {
  state: TabProps['state'];
  handlers: TabProps['handlers'];
}) {
  const beastformState = useBeastformState(
    state.classSelection?.className ?? null,
    state.progression.currentLevel,
    state.beastform,
    state.beastformEnabled
  );
  const beastformActions = useBeastformActions(handlers.setBeastform);

  return (
    <CombatPanel className="combat-beastform-panel">
      {beastformState.isActive ? (
        <QuickBeastformStrip beastform={state.beastform} />
      ) : (
        <CombatEmpty title="No beastform active" />
      )}
      <BeastformPanel
        availableForms={beastformState.availableForms}
        isActive={beastformState.isActive}
        onActivateWithStress={beastformActions.activateWithStress}
        onActivateWithEvolution={beastformActions.activateWithEvolution}
        onDeactivate={beastformActions.deactivate}
      />
    </CombatPanel>
  );
}

/** Panel content keyed by combat grid subsection id */
export function buildCombatGridPanels({
  state,
  handlers,
  bonusHopeSlots,
  onResourcesChange,
  gameActionsCallbacks,
  playLoadout,
  tier,
  classDomains,
  showCompanion,
  showBeastform,
}: CombatGridPanelsProps): Record<CombatPanelId, ReactNode> {
  return {
    vitals: (
      <CombatVitalsPanel
        state={state}
        handlers={handlers}
        resources={state.resources}
        hopeState={state.hopeWithScars}
        onResourcesChange={onResourcesChange}
        onHopeChange={handlers.setHopeWithScars}
        bonusHopeSlots={bonusHopeSlots}
        conditions={state.conditions}
        onConditionsChange={handlers.setConditions}
      />
    ),
    scores: <CombatTraitsPanel state={state} handlers={handlers} />,
    experiences: <CombatExperiencesPanel experiences={state.experiences} />,
    'battle-scores': (
      <CombatBattleScoresPanel
        coreScores={state.coreScores}
        thresholds={state.thresholds}
      />
    ),
    status: (
      <CombatPanel className="combat-status-panel">
        <PlayStatusPanel state={state} handlers={handlers} />
      </CombatPanel>
    ),
    'class-features': (
      <CombatClassFeaturesPanel state={state} handlers={handlers} />
    ),
    'ancestry-features': (
      <CombatAncestryFeaturesPanel state={state} handlers={handlers} />
    ),
    'community-features': (
      <CombatCommunityFeaturesPanel state={state} handlers={handlers} />
    ),
    companion: showCompanion ? (
      <CombatCompanionPanel state={state} handlers={handlers} />
    ) : null,
    beastform: showBeastform ? (
      <CombatBeastformPanel state={state} handlers={handlers} />
    ) : null,
    loadout: (
      <CombatLoadoutPanel
        state={state}
        handlers={handlers}
        playLoadout={playLoadout}
      />
    ),
    equipment: <CombatEquipmentPanel state={state} handlers={handlers} />,
    items: <CombatItemsPanel state={state} handlers={handlers} />,
    actions: (
      <CombatActionsPanel
        state={state}
        handlers={handlers}
        gameActionsCallbacks={gameActionsCallbacks}
      />
    ),
  };
}
