import { useCallback, useMemo } from 'react';

import {
  applyDeathMoveClearing,
  DeathMoveModal,
  DeathMoveSubsection,
  dismissDeathMoveSubsection,
  shouldShowDeathSubsection,
} from '@/components/death-move';
import { createRestHandler } from '@/components/demo/demo-handlers';
import type { TabProps } from '@/components/demo/demo-types';
import { useDeathMoveHandler } from '@/components/demo/use-death-move-handler';
import { getSubclassByName } from '@/lib/data/classes/lookup';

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
