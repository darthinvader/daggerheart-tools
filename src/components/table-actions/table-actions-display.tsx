import { Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect } from 'react';

import { ActionsStudioEmptyHint } from '@/components/table-actions/actions-studio-parts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { TableAction } from '@/lib/schemas/character-state';
import { createTableActionDraft } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

interface TableActionsDisplayProps {
  actions: TableAction[];
  onChange?: (actions: TableAction[]) => void;
  className?: string;
  readOnly?: boolean;
  compact?: boolean;
  onAdd?: () => void;
  onAddReady?: (add: () => void) => void;
}

function ActionEditor({
  action,
  index,
  onChange,
  onRemove,
  readOnly,
  compact,
}: {
  action: TableAction;
  index: number;
  onChange: (index: number, action: TableAction) => void;
  onRemove: (index: number) => void;
  readOnly?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'actions-studio-shortcut space-y-1.5',
        compact && 'space-y-1'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Label className="text-muted-foreground sr-only">
          Shortcut {index + 1}
        </Label>
        {!readOnly ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-destructive ml-auto size-6"
            onClick={() => onRemove(index)}
            aria-label={`Remove shortcut ${index + 1}`}
          >
            <Trash2 className="size-3" />
          </Button>
        ) : null}
      </div>
      <Input
        value={action.label}
        placeholder="Button label"
        readOnly={readOnly}
        onChange={e => onChange(index, { ...action, label: e.target.value })}
        className={cn(compact && 'h-7 text-xs')}
      />
      <Input
        value={action.costHint ?? ''}
        placeholder="Cost hint (optional)"
        readOnly={readOnly}
        onChange={e =>
          onChange(index, {
            ...action,
            costHint: e.target.value || undefined,
          })
        }
        className={cn(compact && 'h-7 text-xs')}
      />
      <Textarea
        value={action.description ?? ''}
        placeholder="What happens when you tap this?"
        rows={compact ? 2 : 3}
        readOnly={readOnly}
        onChange={e =>
          onChange(index, {
            ...action,
            description: e.target.value || undefined,
          })
        }
        className={cn('resize-none', compact && 'min-h-0 text-xs')}
      />
      <div className={cn('grid grid-cols-2 gap-1.5', !compact && 'gap-2')}>
        <div className="space-y-0.5">
          <Label className="text-muted-foreground sr-only">Hope delta</Label>
          <Input
            type="number"
            value={action.hopeDelta ?? ''}
            placeholder="Hope Δ"
            readOnly={readOnly}
            onChange={e => {
              const raw = e.target.value.trim();
              onChange(index, {
                ...action,
                hopeDelta: raw === '' ? undefined : Number.parseInt(raw, 10),
              });
            }}
            className={cn(compact && 'h-7 text-xs')}
          />
        </div>
        <div className="space-y-0.5">
          <Label className="text-muted-foreground sr-only">Stress delta</Label>
          <Input
            type="number"
            value={action.stressDelta ?? ''}
            placeholder="Stress Δ"
            readOnly={readOnly}
            onChange={e => {
              const raw = e.target.value.trim();
              onChange(index, {
                ...action,
                stressDelta: raw === '' ? undefined : Number.parseInt(raw, 10),
              });
            }}
            className={cn(compact && 'h-7 text-xs')}
          />
        </div>
      </div>
    </div>
  );
}

/** Build: custom one-tap table shortcuts (SRD actions stay in Combat). */
export function TableActionsDisplay({
  actions,
  onChange,
  className,
  readOnly = false,
  compact = false,
  onAdd,
  onAddReady,
}: TableActionsDisplayProps) {
  const updateAction = useCallback(
    (index: number, action: TableAction) => {
      onChange?.(actions.map((item, i) => (i === index ? action : item)));
    },
    [actions, onChange]
  );

  const removeAction = useCallback(
    (index: number) => {
      onChange?.(actions.filter((_, i) => i !== index));
    },
    [actions, onChange]
  );

  const addAction = useCallback(() => {
    if (onAdd) {
      onAdd();
      return;
    }
    onChange?.([...actions, createTableActionDraft()]);
  }, [actions, onAdd, onChange]);

  useEffect(() => {
    onAddReady?.(addAction);
  }, [addAction, onAddReady]);

  if (actions.length === 0) {
    return (
      <div className={className}>
        <ActionsStudioEmptyHint onAdd={addAction} readOnly={readOnly} />
      </div>
    );
  }

  return (
    <div className={cn('space-y-1.5', className)}>
      {actions.map((action, index) => (
        <ActionEditor
          key={action.id}
          action={action}
          index={index}
          onChange={updateAction}
          onRemove={removeAction}
          readOnly={readOnly}
          compact={compact}
        />
      ))}
      {!readOnly && !compact ? (
        <Button variant="outline" size="sm" onClick={addAction}>
          <Plus className="mr-1 size-4" />
          Add shortcut
        </Button>
      ) : null}
    </div>
  );
}
