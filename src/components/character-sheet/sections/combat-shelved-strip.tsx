import { ArchiveRestore } from 'lucide-react';
import type { CSSProperties } from 'react';

import { Button } from '@/components/ui/button';
import {
  COMBAT_PANEL_LABELS,
  type CombatPanelId,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  type CombatGridChromeDefaults,
  type CombatGridPanelChromeEntry,
  type CombatPanelAccent,
  getPanelChromeColors,
} from '@/lib/character-sheet/combat-grid-prefs';
import { cn } from '@/lib/utils';

interface CombatShelvedStripProps {
  shelved: CombatPanelId[];
  accents?: Partial<Record<string, CombatPanelAccent>>;
  chrome?: Partial<Record<string, CombatGridPanelChromeEntry>>;
  chromeDefaults?: Partial<CombatGridChromeDefaults>;
  onRestore: (panelId: CombatPanelId) => void;
  className?: string;
}

/** Compact bar below the character header — restore shelved combat panels. */
export function CombatShelvedStrip({
  shelved,
  accents,
  chrome,
  chromeDefaults,
  onRestore,
  className,
}: CombatShelvedStripProps) {
  if (shelved.length === 0) return null;

  return (
    <div className={cn('combat-shelved-strip', className)}>
      <span className="combat-shelved-strip-label">
        <ArchiveRestore className="size-3" aria-hidden />
        Shelved
      </span>
      <div className="combat-shelved-strip-chips">
        {shelved.map(panelId => {
          const { accent } = getPanelChromeColors(
            chrome,
            accents,
            panelId,
            chromeDefaults
          );
          return (
            <Button
              key={panelId}
              type="button"
              variant="outline"
              size="sm"
              className="combat-shelved-chip h-6 gap-1 px-2 text-[10px]"
              style={
                accent
                  ? ({
                      '--combat-panel-accent': accent,
                    } as CSSProperties)
                  : undefined
              }
              onClick={() => onRestore(panelId)}
            >
              <span className="combat-shelved-chip-dot" aria-hidden />
              {COMBAT_PANEL_LABELS[panelId]}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
