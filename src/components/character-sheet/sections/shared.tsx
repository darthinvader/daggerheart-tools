import { useMemo } from 'react';

import { DeathMoveModal } from '@/components/death-move';
import { createRestHandler } from '@/components/demo/demo-handlers';
import type { TabProps } from '@/components/demo/demo-types';
import { useDeathMoveHandler } from '@/components/demo/use-death-move-handler';
import { getSubclassByName } from '@/lib/data/classes';

export function CharacterDeathMoveModal({ state, handlers }: TabProps) {
  const handleExecuteDeathMove = useDeathMoveHandler({
    deathState: state.deathState,
    resources: state.resources,
    progressionLevel: state.progression.currentLevel,
    setDeathState: handlers.setDeathState,
    setResources: prev => handlers.setResources(prev(state.resources)),
  });

  return (
    <DeathMoveModal
      isOpen={state.deathState.deathMovePending}
      onClose={() =>
        handlers.setDeathState({
          ...state.deathState,
          deathMovePending: false,
        })
      }
      characterLevel={state.progression.currentLevel}
      characterName={state.identity.name}
      onExecuteMove={handleExecuteDeathMove}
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
