import { useCallback, useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { useDeathMoveHandler } from '@/components/character-sheet/use-death-move-handler';
import type { CompanionState } from '@/components/companion/types';
import {
  applyDeathMoveClearing,
  DeathMoveModal,
  DeathMoveSubsection,
  dismissDeathMoveSubsection,
  shouldShowDeathSubsection,
} from '@/components/death-move';
import type { ResourcesState } from '@/components/resources';
import type { RestResult, RestState } from '@/components/rest';
import type { HopeWithScarsState } from '@/components/scars/hope-types';
import { getSubclassByName } from '@/lib/data/classes/lookup';

function createRestHandler(params: {
  resources: ResourcesState;
  hopeWithScars: HopeWithScarsState;
  companion: CompanionState | undefined;
  restState: RestState;
  setResources: (v: ResourcesState) => void;
  setHopeWithScars: (v: HopeWithScarsState) => void;
  setCompanion: (v: CompanionState | undefined) => void;
  setRestState: (v: RestState) => void;
}) {
  const {
    resources,
    hopeWithScars,
    companion,
    restState,
    setResources,
    setHopeWithScars,
    setCompanion,
    setRestState,
  } = params;

  return (result: RestResult) => {
    const { hpRecovered, stressCleared, armorRepaired, hopeGained } =
      tallyRestMoves(result);

    setResources({
      ...resources,
      hp: {
        ...resources.hp,
        current: Math.min(resources.hp.max, resources.hp.current + hpRecovered),
      },
      stress: {
        ...resources.stress,
        current: Math.max(0, resources.stress.current - stressCleared),
      },
      armorScore: {
        ...resources.armorScore,
        current: Math.max(0, resources.armorScore.current - armorRepaired),
      },
    });
    setHopeWithScars({
      ...hopeWithScars,
      current: Math.min(hopeWithScars.max, hopeWithScars.current + hopeGained),
    });

    if (companion) {
      const companionStressCleared =
        result.restType === 'long'
          ? companion.markedStress
          : Math.min(stressCleared, 1);
      setCompanion({
        ...companion,
        markedStress: Math.max(
          0,
          companion.markedStress - companionStressCleared
        ),
      });
    }

    setRestState(buildNextRestState(restState, result));
  };
}

function classifyRestMove(moveId: string) {
  if (moveId.includes('wounds') || moveId.includes('hp')) return 'hpRecovered';
  if (moveId.includes('stress')) return 'stressCleared';
  if (moveId.includes('armor')) return 'armorRepaired';
  if (moveId.includes('prepare') || moveId.includes('hope'))
    return 'hopeGained';
  return null;
}

function tallyRestMoves(result: RestResult) {
  const tally = {
    hpRecovered: 0,
    stressCleared: 0,
    armorRepaired: 0,
    hopeGained: 0,
  };

  for (const moveResult of result.moveResults) {
    const key = classifyRestMove(moveResult.moveId);
    if (key) tally[key] += moveResult.amount;
  }

  return tally;
}

function buildNextRestState(restState: RestState, result: RestResult) {
  return {
    ...restState,
    lastShortRest:
      result.restType === 'short' ? result.timestamp : restState.lastShortRest,
    lastLongRest:
      result.restType === 'long' ? result.timestamp : restState.lastLongRest,
    shortRestsToday:
      result.restType === 'short' ? restState.shortRestsToday + 1 : 0,
  };
}

function useCharacterDeathMoveHandlers({ state, handlers }: TabProps) {
  const handleExecuteDeathMove = useDeathMoveHandler({
    deathState: state.deathState,
    resources: state.resources,
    progressionLevel: state.progression.currentLevel,
    setDeathState: handlers.setDeathState,
    setResources: prev => handlers.setResources(prev(state.resources)),
  });

  const handleAllocateClearing = useCallback(
    (hpAmount: number, stressAmount: number) => {
      handlers.setResources(
        applyDeathMoveClearing(state.resources, hpAmount, stressAmount)
      );
    },
    [handlers, state.resources]
  );

  return { handleExecuteDeathMove, handleAllocateClearing };
}

export function CharacterDeathMoveModal({ state, handlers }: TabProps) {
  const { handleExecuteDeathMove, handleAllocateClearing } =
    useCharacterDeathMoveHandlers({ state, handlers });

  return (
    <DeathMoveModal
      isOpen={state.deathState.deathMovePending}
      onClose={() =>
        handlers.setDeathState(dismissDeathMoveSubsection(state.deathState))
      }
      characterLevel={state.progression.currentLevel}
      characterName={state.identity.name}
      onExecuteMove={handleExecuteDeathMove}
      onAllocateClearing={handleAllocateClearing}
    />
  );
}

/** Inline vitals death move — build stats + combat vitals subsections. */
export function CharacterDeathMoveSubsection({
  state,
  handlers,
  className,
}: TabProps & { className?: string }) {
  const { handleExecuteDeathMove, handleAllocateClearing } =
    useCharacterDeathMoveHandlers({ state, handlers });

  const shouldShow = useMemo(
    () =>
      shouldShowDeathSubsection(state.resources.hp.current, state.deathState),
    [state.deathState, state.resources.hp.current]
  );

  if (!shouldShow) {
    return null;
  }

  return (
    <DeathMoveSubsection
      key={`death-move-${state.deathState.deathMoveGeneration ?? 0}`}
      characterLevel={state.progression.currentLevel}
      characterName={state.identity.name}
      onExecuteMove={handleExecuteDeathMove}
      onAllocateClearing={handleAllocateClearing}
      onDismiss={() =>
        handlers.setDeathState(dismissDeathMoveSubsection(state.deathState))
      }
      onComplete={() =>
        handlers.setDeathState({
          ...state.deathState,
          deathMovePending: false,
        })
      }
      className={className}
    />
  );
}

export function useRestHandler(
  state: TabProps['state'],
  handlers: TabProps['handlers']
) {
  return useMemo(
    () =>
      createRestHandler({
        resources: state.resources,
        hopeWithScars: state.hopeWithScars,
        companion: state.companion,
        restState: state.restState,
        setResources: handlers.setResources,
        setHopeWithScars: handlers.setHopeWithScars,
        setCompanion: handlers.setCompanion,
        setRestState: handlers.setRestState,
      }),
    [state, handlers]
  );
}

export function useHasCompanionFeature(
  classSelection: TabProps['state']['classSelection']
): boolean {
  return useMemo(() => {
    const hasCompanionFlag = (
      value: unknown
    ): value is { companion?: boolean } =>
      Boolean(value && typeof value === 'object' && 'companion' in value);
    if (!classSelection?.className || !classSelection?.subclassName)
      return false;
    if (classSelection.isHomebrew && classSelection.homebrewClass) {
      const homebrewSubclass = classSelection.homebrewClass.subclasses.find(
        s => s.name === classSelection.subclassName
      );
      return Boolean(homebrewSubclass?.companion);
    }
    const subclass = getSubclassByName(
      classSelection.className,
      classSelection.subclassName
    );
    return hasCompanionFlag(subclass) && Boolean(subclass.companion);
  }, [classSelection]);
}
