import { lazy, Suspense, useCallback, useMemo, useState } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import type { RollExperience } from '@/components/dice-roller/duality-roll-dialog';
import type { TraitName } from '@/components/traits/traits-display';

const TRAIT_NAMES: TraitName[] = [
  'Agility',
  'Strength',
  'Finesse',
  'Instinct',
  'Presence',
  'Knowledge',
];
import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

import { useCombatPanelSortedItems } from './combat-item-order-context';
import {
  CombatAxis,
  CombatPanel,
  CombatTile,
  CombatTileGrid,
} from './combat-panel-ui';
import { usePlayModifiers } from './play-utils';

const DualityRollDialog = lazy(() =>
  import('@/components/dice-roller/duality-roll-dialog').then(m => ({
    default: m.DualityRollDialog,
  }))
);

interface CombatTraitsPanelProps extends TabProps {
  className?: string;
}

/** Trait grid — roll + mark, styled like battle-scores tiles. */
export function CombatTraitsPanel({
  state,
  handlers,
  className,
}: CombatTraitsPanelProps) {
  const { traitModifiersWithBeastform } = usePlayModifiers(state);
  const [rollDialogOpen, setRollDialogOpen] = useState(false);
  const [rollTrait, setRollTrait] = useState<{
    name: TraitName;
    modifier: number;
  } | null>(null);

  const handleRollHopeChange = useCallback(
    (delta: number) => {
      handlers.setHopeWithScars({
        ...state.hopeWithScars,
        current: Math.min(
          state.hopeWithScars.max,
          state.hopeWithScars.current + delta
        ),
      });
    },
    [handlers, state.hopeWithScars]
  );

  const handleSpendHope = useCallback(
    (amount: number) => {
      handlers.setHopeWithScars({
        ...state.hopeWithScars,
        current: Math.max(0, state.hopeWithScars.current - amount),
      });
    },
    [handlers, state.hopeWithScars]
  );

  const handleTraitClick = useCallback((name: TraitName, modifier: number) => {
    setRollTrait({ name, modifier });
    setRollDialogOpen(true);
  }, []);

  const traitItems = useMemo(
    () => TRAIT_NAMES.map(name => ({ key: name, name })),
    []
  );
  const { sortedItems: sortedTraits, getReorderProps } =
    useCombatPanelSortedItems(traitItems, trait => trait.key);

  const handleMarkToggle = useCallback(
    (name: TraitName) => {
      handlers.setTraits({
        ...state.traits,
        [name]: {
          ...state.traits[name],
          marked: !state.traits[name].marked,
        },
      });
    },
    [handlers, state.traits]
  );

  return (
    <CombatPanel className={cn('combat-traits-panel', className)}>
      <CombatAxis from="Trait" to="tap to roll" />
      <CombatTileGrid columns={3}>
        {sortedTraits.map((traitItem, index) => {
          const name = traitItem.name;
          const trait = state.traits[name];
          const equipMod = traitModifiersWithBeastform[name] ?? 0;
          const total = trait.value + trait.bonus + equipMod;
          const sign = total >= 0 ? '+' : '';

          return (
            <CombatTile
              key={name}
              itemKey={name}
              value={
                <>
                  {sign}
                  {total}
                </>
              }
              label={name.slice(0, 3)}
              tone="trait"
              marked={trait.marked}
              onClick={() => handleTraitClick(name, total)}
              onToggle={() => handleMarkToggle(name)}
              {...getReorderProps(name, index)}
            >
              {equipMod !== 0 ? (
                <span className="combat-tile-sub">
                  {equipMod > 0 ? '+' : ''}
                  {equipMod} eq
                </span>
              ) : trait.marked ? (
                <span className="combat-tile-sub combat-tile-sub-marked">
                  <Check className="size-2.5" aria-hidden />
                  marked
                </span>
              ) : null}
            </CombatTile>
          );
        })}
      </CombatTileGrid>

      {rollTrait && rollDialogOpen ? (
        <Suspense fallback={null}>
          <DualityRollDialog
            open={rollDialogOpen}
            onOpenChange={setRollDialogOpen}
            defaultModifier={rollTrait.modifier}
            rollLabel={`${rollTrait.name} Check`}
            onHopeChange={handleRollHopeChange}
            currentHope={state.hopeWithScars.current}
            experiences={state.experiences.items as RollExperience[]}
            onSpendHope={handleSpendHope}
          />
        </Suspense>
      ) : null}
    </CombatPanel>
  );
}
