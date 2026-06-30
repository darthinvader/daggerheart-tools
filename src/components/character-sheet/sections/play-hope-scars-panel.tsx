import type { TabProps } from '@/components/character-sheet/types';
import { HopeWithScarsDisplay } from '@/components/scars/hope-with-scars-display';

/** Scar detail and hope slot edit — shown when scars exist or companion hope applies. */
export function PlayHopeScarsPanel({ state, handlers }: TabProps) {
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;
  const scars = state.hopeWithScars.scars ?? [];

  if (scars.length === 0 && bonusHopeSlots === 0) {
    return null;
  }

  return (
    <HopeWithScarsDisplay
      state={state.hopeWithScars}
      onChange={handlers.setHopeWithScars}
      bonusHopeSlots={bonusHopeSlots}
    />
  );
}
