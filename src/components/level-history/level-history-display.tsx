import { TrendingUp } from 'lucide-react';
import { useSheetShellClasses } from '@/components/character-sheet/character-sheet-content-context';
import { Badge } from '@/components/ui/badge';
import type { LevelUpEntry } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

interface LevelHistoryDisplayProps {
  entries: LevelUpEntry[];
  currentLevel: number;
  className?: string;
  /** Strip outer shell when parent CombatPanel supplies the chrome */
  embedded?: boolean;
}

export function LevelHistoryDisplay({
  entries,
  currentLevel,
  className,
  embedded = false,
}: LevelHistoryDisplayProps) {
  const shell = useSheetShellClasses(className);
  const sorted = [...entries].sort((a, b) => a.level - b.level);

  const body =
    sorted.length === 0 ? (
      <p className="text-muted-foreground text-sm">
        No level-up selections recorded yet. Choices are saved automatically
        when you level up (currently level {currentLevel}).
      </p>
    ) : (
      <ul className="space-y-2">
        {sorted.map(entry => (
          <li
            key={entry.level}
            className={cn(
              embedded
                ? 'rounded-lg border p-2.5'
                : cn(shell.inlinePanel, 'space-y-2')
            )}
          >
            <div className="mb-1.5 flex items-center gap-2">
              <span className="text-sm font-medium">Level {entry.level}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(entry.selections).map(([optionId, count]) =>
                count > 0 ? (
                  <Badge key={optionId} variant="secondary" className="text-xs">
                    {formatOptionLabel(optionId)} ×{count}
                  </Badge>
                ) : null
              )}
            </div>
            {entry.notes ? (
              <p className="text-muted-foreground mt-1.5 text-sm">
                {entry.notes}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    );

  if (embedded) {
    return <div className={cn('min-h-0', className)}>{body}</div>;
  }

  return (
    <section className={shell.shell}>
      <div className={shell.header}>
        <div className="flex items-center gap-2">
          <TrendingUp className="size-5" />
          <h3 className={shell.title}>Level-Up History</h3>
        </div>
      </div>
      <div className={shell.bodyPadded}>{body}</div>
    </section>
  );
}

function formatOptionLabel(optionId: string): string {
  return optionId
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
