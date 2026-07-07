import type { useNavigate } from '@tanstack/react-router';
/**
 * Campaign battle route — initial battle load effect.
 *
 * On mount, find the battle referenced by `?battleId=` (or the latest
 * active/paused battle), load it, and patch the URL. When nothing matches
 * and we aren't explicitly creating a new battle, reset the roster.
 */
import { useEffect } from 'react';

import type { useBattleRosterState } from '@/components/battle-tracker/use-battle-tracker-state';
import type { BattleState } from '@/lib/schemas/battle';
import type { Campaign } from '@/lib/schemas/campaign';

export function useInitialBattleLoad({
  campaign,
  initialBattleId,
  isNewBattle,
  campaignId,
  hasLoadedInitialBattle,
  setHasLoadedInitialBattle,
  rosterActions,
  loadBattleState,
  resetBattle,
  navigate,
}: {
  campaign: Campaign | null;
  initialBattleId?: string;
  isNewBattle?: boolean;
  campaignId: string;
  hasLoadedInitialBattle: boolean;
  setHasLoadedInitialBattle: (value: boolean) => void;
  rosterActions: ReturnType<typeof useBattleRosterState>['rosterActions'];
  loadBattleState: (state: BattleState) => void;
  resetBattle: () => void;
  navigate: ReturnType<typeof useNavigate>;
}) {
  useEffect(() => {
    if (!campaign || hasLoadedInitialBattle) return;

    let battleToLoad: BattleState | undefined;

    if (initialBattleId) {
      battleToLoad = campaign.battles?.find(b => b.id === initialBattleId);
    }

    // Only auto-load active/paused battles if not explicitly creating a new one
    if (!battleToLoad && !isNewBattle) {
      battleToLoad = campaign.battles?.find(
        b => b.status === 'active' || b.status === 'paused'
      );
    }

    if (battleToLoad) {
      loadBattleState(battleToLoad);
      if (battleToLoad.id !== initialBattleId) {
        navigate({
          to: '/gm/campaigns/$id/battle',
          params: { id: campaignId },
          search: { battleId: battleToLoad.id, tab: 'gm-tools' },
          replace: true,
        }).catch(error => {
          console.error(
            'Navigation to battle failed:',
            error instanceof Error ? error.message : error
          );
        });
      }
    } else {
      rosterActions.setCharacters([]);
      rosterActions.setAdversaries([]);
      rosterActions.setEnvironments([]);
      rosterActions.setSpotlightHistory([]);
      rosterActions.setSpotlightHistoryTimeline([]);
      rosterActions.setRollHistory([]);
      rosterActions.setCurrentRound(1);
      rosterActions.setSpotlight(null);
      rosterActions.setFearPool(0);
      rosterActions.setUseMassiveThreshold(false);
      resetBattle();
    }

    setHasLoadedInitialBattle(true);
  }, [
    campaign,
    initialBattleId,
    isNewBattle,
    hasLoadedInitialBattle,
    rosterActions,
    navigate,
    campaignId,
    loadBattleState,
    resetBattle,
    setHasLoadedInitialBattle,
  ]);
}
