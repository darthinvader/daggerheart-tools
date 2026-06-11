import { ArchiveRestore } from 'lucide-react';
import type { CSSProperties } from 'react';

import { Button } from '@/components/ui/button';
import {
  type CombatGridChromeDefaults,
  type CombatGridPanelChromeEntry,
  type CombatPanelAccent,
  getPanelChromeColors,
} from '@/lib/character-sheet/combat-grid-prefs';
import {
  getSectionGridConfig,
  type GridSectionId,
} from '@/lib/character-sheet/section-grid/registry';
import { cn } from '@/lib/utils';

interface SheetSectionShelvedStripProps {
  sectionId: GridSectionId;
  shelved: string[];
  accents?: Partial<Record<string, CombatPanelAccent>>;
  chrome?: Partial<Record<string, CombatGridPanelChromeEntry>>;
  chromeDefaults?: Partial<CombatGridChromeDefaults>;
  onRestore: (panelId: string) => void;
  className?: string;
}

/** Compact bar below the character header — restore shelved subsection panels. */
export function SheetSectionShelvedStrip({
  sectionId,
  shelved,
  accents,
  chrome,
  chromeDefaults,
  onRestore,
  className,
}: SheetSectionShelvedStripProps) {
  if (shelved.length === 0) return null;

  const { labels } = getSectionGridConfig(sectionId);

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
              {labels[panelId] ?? panelId}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
