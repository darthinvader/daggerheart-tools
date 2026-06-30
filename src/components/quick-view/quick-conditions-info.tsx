import { Plus, X } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { useCallback, useState } from 'react';
import { DEFAULT_CONDITION_STYLE } from '@/components/conditions/condition-defaults';
import type { ConditionsState } from '@/components/conditions/conditions-display';
import { CONDITION_ICON_MAP } from '@/components/conditions/custom-condition-dialog';
import { CONDITION_SUGGESTIONS } from '@/components/identity-editor/trait-suggestions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { CustomConditionDefinition } from '@/lib/schemas/character-state';
import { CONDITION_PRESET_ICONS } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

interface QuickConditionsInfoProps {
  conditions: ConditionsState;
  onChange?: (conditions: ConditionsState) => void;
  className?: string;
}

export function QuickConditionsInfo({
  conditions,
  onChange,
  className,
}: QuickConditionsInfoProps) {
  const [newCondition, setNewCondition] = useState('');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const filteredSuggestions = CONDITION_SUGGESTIONS.filter(
    suggestion =>
      suggestion.toLowerCase().includes(newCondition.toLowerCase()) &&
      !conditions.items.some(
        item => item.toLowerCase() === suggestion.toLowerCase()
      )
  );

  const handleAdd = useCallback(
    (name?: string) => {
      if (!onChange) return;
      const trimmed = (name ?? newCondition).trim();
      if (!trimmed) return;
      if (conditions.items.includes(trimmed)) return;
      onChange({ items: [...conditions.items, trimmed] });
      setNewCondition('');
      setPopoverOpen(false);
      setShowSuggestions(true);
    },
    [newCondition, conditions, onChange]
  );

  const handleRemove = useCallback(
    (idx: number) => {
      onChange?.({ items: conditions.items.filter((_, i) => i !== idx) });
    },
    [conditions, onChange]
  );

  return (
    <div className={cn('quick-conditions-card', className)}>
      {/* Header with add button */}
      <div className="quick-conditions-header">
        <span className="quick-conditions-count">
          {conditions.items.length === 0
            ? 'No conditions'
            : `${conditions.items.length} active`}
        </span>
        {onChange && (
          <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="quick-conditions-add-btn"
              >
                <Plus className="size-3.5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-2" align="end">
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="Condition..."
                    value={newCondition}
                    onChange={e => {
                      setNewCondition(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onKeyDown={e => e.key === 'Enter' && handleAdd()}
                    className="h-8 text-sm"
                  />
                  <Button
                    size="sm"
                    onClick={() => handleAdd()}
                    disabled={!newCondition.trim()}
                    className="h-8"
                  >
                    Add
                  </Button>
                </div>
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <div className="max-h-40 overflow-auto rounded-md border">
                    {filteredSuggestions.map(suggestion => {
                      const style = DEFAULT_CONDITION_STYLE[suggestion];
                      const iconName = style?.icon as
                        | (typeof CONDITION_PRESET_ICONS)[number]
                        | undefined;
                      const SuggestionIcon =
                        iconName && iconName in CONDITION_ICON_MAP
                          ? CONDITION_ICON_MAP[iconName]
                          : undefined;

                      return (
                        <button
                          key={suggestion}
                          type="button"
                          className="hover:bg-muted flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs"
                          onClick={() => handleAdd(suggestion)}
                        >
                          {SuggestionIcon ? (
                            <SuggestionIcon className="size-3 shrink-0" />
                          ) : null}
                          {suggestion}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* Conditions list */}
      {conditions.items.length === 0 ? (
        <p className="quick-conditions-empty">
          <Sparkles className="size-3.5" /> All clear
        </p>
      ) : (
        <div className="quick-conditions-list">
          {conditions.items.map((condition, idx) => {
            const def: CustomConditionDefinition | undefined =
              conditions.customDefinitions?.[condition] ??
              DEFAULT_CONDITION_STYLE[condition];
            const iconName = def?.icon as
              | (typeof CONDITION_PRESET_ICONS)[number]
              | undefined;
            const IconComp =
              iconName && iconName in CONDITION_ICON_MAP
                ? CONDITION_ICON_MAP[iconName]
                : undefined;
            const color = def?.color;

            return (
              <Badge
                key={idx}
                variant="secondary"
                className="quick-condition-badge gap-1"
                style={
                  color
                    ? {
                        backgroundColor: `${color}20`,
                        color,
                        borderColor: `${color}40`,
                        borderWidth: '1px',
                      }
                    : undefined
                }
                title={def?.description}
              >
                {IconComp && <IconComp className="size-2.5" />}
                {condition}
                {onChange && (
                  <button
                    onClick={() => handleRemove(idx)}
                    className="quick-condition-remove"
                  >
                    <X className="size-2.5" />
                  </button>
                )}
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}
