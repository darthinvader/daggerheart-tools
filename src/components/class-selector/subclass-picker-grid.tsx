import { HelpCircle } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { GameClass, GameSubclass } from '@/lib/data/classes/types';
import { ClassIcons, ICON_SIZE_LG } from '@/lib/icons';
import { CLASS_COLORS } from '@/lib/schemas/class-selection';
import { cn } from '@/lib/utils';

import { SubclassCard } from './subclass-card';

export function SubclassPickerGrid({
  gameClass,
  selectedSubclass,
  onSelect,
  immediate = false,
  showHeader = true,
  showActions = false,
  onCancel,
}: {
  gameClass: GameClass;
  selectedSubclass: GameSubclass | undefined;
  onSelect: (className: string, subclass: GameSubclass) => void;
  /** Select on card click instead of requiring confirm */
  immediate?: boolean;
  showHeader?: boolean;
  showActions?: boolean;
  onCancel?: () => void;
}) {
  const [tempSelection, setTempSelection] = useState<GameSubclass | null>(
    selectedSubclass ?? null
  );

  const ClassIcon = ClassIcons[gameClass.name] ?? HelpCircle;
  const colorClass = CLASS_COLORS[gameClass.name] ?? 'text-foreground';

  const handlePick = useCallback(
    (subclass: GameSubclass) => {
      setTempSelection(subclass);
      if (immediate) {
        onSelect(gameClass.name, subclass);
      }
    },
    [gameClass.name, immediate, onSelect]
  );

  const handleConfirm = useCallback(() => {
    if (tempSelection) {
      onSelect(gameClass.name, tempSelection);
    }
  }, [gameClass.name, onSelect, tempSelection]);

  return (
    <div className="subclass-picker-grid space-y-3">
      {showHeader ? (
        <header className="subclass-picker-grid-header">
          <h4
            className={cn(
              'flex items-center gap-2 text-sm font-semibold',
              colorClass
            )}
          >
            <ClassIcon size={ICON_SIZE_LG} />
            <span>{gameClass.name} subclasses</span>
          </h4>
          <p className="text-muted-foreground text-xs">
            Pick a specialization for {gameClass.name}.
          </p>
        </header>
      ) : null}

      <div className="subclass-picker-grid-cards grid grid-cols-1 items-stretch gap-3 md:grid-cols-2">
        {gameClass.subclasses.map(subclass => (
          <SubclassCard
            key={subclass.name}
            subclass={subclass}
            className={gameClass.name}
            isSelected={
              immediate
                ? selectedSubclass?.name === subclass.name
                : tempSelection?.name === subclass.name
            }
            onSelect={() => handlePick(subclass)}
          />
        ))}
      </div>

      {showActions ? (
        <div className="flex justify-end gap-2 border-t pt-3">
          {onCancel ? (
            <Button variant="outline" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button size="sm" onClick={handleConfirm} disabled={!tempSelection}>
            {tempSelection ? `Select ${tempSelection.name}` : 'Select subclass'}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
