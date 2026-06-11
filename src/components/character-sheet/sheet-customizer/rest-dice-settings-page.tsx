import { Dices } from 'lucide-react';

import { RestDiceCustomizer } from '@/components/character-sheet/sheet-customizer/rest-dice-customizer';
import { REST_DICE_QUALITY_LABELS } from '@/lib/character-sheet/rest-dice-prefs';
import { getRestDiceStudioPreset } from '@/lib/character-sheet/rest-dice-themes';
import {
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';

export function RestDiceSettingsPage({
  quickView,
  onQuickViewChange,
  readOnly,
}: {
  quickView: QuickViewPreferences;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  readOnly?: boolean;
}) {
  const dice = normalizeQuickViewPreferences(quickView).restDice;
  const presetLabel =
    getRestDiceStudioPreset(dice.lookPreset)?.label ?? 'Custom';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2">
        <Dices className="text-primary size-4 shrink-0" aria-hidden />
        <span className="text-sm font-medium">Rest dice</span>
        {dice.enabled ? (
          <>
            <span className="text-muted-foreground text-[10px]">·</span>
            <span className="text-muted-foreground text-[10px]">
              {presetLabel}
            </span>
            <span className="text-muted-foreground text-[10px]">·</span>
            <span className="text-muted-foreground text-[10px] capitalize">
              {dice.scale} · {REST_DICE_QUALITY_LABELS[dice.quality]}
            </span>
          </>
        ) : (
          <span className="text-muted-foreground text-[10px]">
            Instant recovery (3D off)
          </span>
        )}
      </div>

      <RestDiceCustomizer
        quickView={quickView}
        onQuickViewChange={onQuickViewChange}
        readOnly={readOnly}
        variant="page"
      />
    </div>
  );
}
