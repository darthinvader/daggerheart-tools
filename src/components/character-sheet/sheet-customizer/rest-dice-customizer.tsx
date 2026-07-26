import { Dices } from 'lucide-react';

import {
  RestDiceAnimationCard,
  RestDiceColorsCard,
  RestDiceFineTuning,
  RestDiceRollBehaviorCard,
} from '@/components/character-sheet/sheet-customizer/rest-dice-customizer-parts';
import { useRestDiceCustomizerCore } from '@/components/character-sheet/sheet-customizer/use-rest-dice-customizer-core';
import type { QuickViewPreferences } from '@/lib/schemas/quick-view';

export function RestDiceCustomizer({
  quickView,
  onQuickViewChange,
  readOnly,
  variant = 'embedded',
}: {
  quickView: QuickViewPreferences;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  readOnly?: boolean;
  variant?: 'embedded' | 'page';
}) {
  const { dice, patch, disabled, advancedOpen, setAdvancedOpen, activePreset } =
    useRestDiceCustomizerCore({ quickView, onQuickViewChange, readOnly });

  return (
    <div className="space-y-2.5">
      {variant === 'embedded' ? (
        <div className="flex items-center gap-2">
          <Dices className="text-primary size-4 shrink-0" aria-hidden />
          <p className="text-muted-foreground text-xs leading-snug">
            Full dice controls live in the <strong>Dice</strong> customizer tab.
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground text-[11px] leading-snug">
          Short &amp; long rest rolls use these settings. Presets set the look;
          tints apply on the <strong>next roll</strong>. Filled edges &amp;
          lighting update live after a roll is on screen.
        </p>
      )}

      <RestDiceAnimationCard
        dice={dice}
        patch={patch}
        disabled={disabled}
        readOnly={readOnly}
        activePreset={activePreset}
      />

      <RestDiceColorsCard
        dice={dice}
        patch={patch}
        disabled={disabled}
        activePreset={activePreset}
      />

      <RestDiceRollBehaviorCard dice={dice} patch={patch} disabled={disabled} />

      <RestDiceFineTuning
        dice={dice}
        patch={patch}
        disabled={disabled}
        open={advancedOpen}
        onOpenChange={setAdvancedOpen}
      />
    </div>
  );
}
