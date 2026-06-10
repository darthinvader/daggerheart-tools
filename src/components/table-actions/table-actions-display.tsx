import { Plus, Trash2, Zap } from 'lucide-react';
import { useCallback } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { TableAction } from '@/lib/schemas/character-state';
import { generateId } from '@/lib/utils';

interface TableActionsDisplayProps {
  actions: TableAction[];
  onChange?: (actions: TableAction[]) => void;
  className?: string;
  readOnly?: boolean;
}

function createEmptyAction(): TableAction {
  return { id: generateId(), label: '', description: '' };
}

function ActionEditor({
  action,
  index,
  onChange,
  onRemove,
  readOnly,
}: {
  action: TableAction;
  index: number;
  onChange: (index: number, action: TableAction) => void;
  onRemove: (index: number) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="space-y-3 rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        <Label className="text-muted-foreground text-xs">
          Shortcut {index + 1}
        </Label>
        {!readOnly ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive h-7 px-2"
            onClick={() => onRemove(index)}
            aria-label={`Remove shortcut ${index + 1}`}
          >
            <Trash2 className="size-3.5" />
          </Button>
        ) : null}
      </div>
      <Input
        value={action.label}
        placeholder="Button label"
        readOnly={readOnly}
        onChange={e => onChange(index, { ...action, label: e.target.value })}
      />
      <Input
        value={action.costHint ?? ''}
        placeholder="Cost hint (optional, e.g. −1 Hope)"
        readOnly={readOnly}
        onChange={e =>
          onChange(index, {
            ...action,
            costHint: e.target.value || undefined,
          })
        }
      />
      <Textarea
        value={action.description ?? ''}
        placeholder="What happens when you tap this at the table?"
        rows={2}
        readOnly={readOnly}
        onChange={e =>
          onChange(index, {
            ...action,
            description: e.target.value || undefined,
          })
        }
      />
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-muted-foreground text-xs">Hope delta</Label>
          <Input
            type="number"
            value={action.hopeDelta ?? ''}
            placeholder="e.g. −3"
            readOnly={readOnly}
            onChange={e => {
              const raw = e.target.value.trim();
              onChange(index, {
                ...action,
                hopeDelta: raw === '' ? undefined : Number.parseInt(raw, 10),
              });
            }}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-muted-foreground text-xs">Stress delta</Label>
          <Input
            type="number"
            value={action.stressDelta ?? ''}
            placeholder="e.g. −1"
            readOnly={readOnly}
            onChange={e => {
              const raw = e.target.value.trim();
              onChange(index, {
                ...action,
                stressDelta: raw === '' ? undefined : Number.parseInt(raw, 10),
              });
            }}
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
    onChange?.([...actions, createEmptyAction()]);
  }, [actions, onChange]);

  return (
    <div className={className}>
      <p className="text-muted-foreground mb-4 text-sm">
        Custom shortcuts appear as buttons in Combat. Set Hope or Stress deltas
        for one-tap resource changes; both deltas together prompt a quick
        confirm. Built-in SRD actions (Critical Success, Tag Team) stay in
        Combat and are not editable here.
      </p>
      {actions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Zap className="size-10 opacity-50" />
          <p className="text-muted-foreground mt-2">No custom shortcuts</p>
          {!readOnly ? (
            <Button variant="outline" className="mt-4" onClick={addAction}>
              <Plus className="mr-1 size-4" />
              Add shortcut
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          {actions.map((action, index) => (
            <ActionEditor
              key={action.id}
              action={action}
              index={index}
              onChange={updateAction}
              onRemove={removeAction}
              readOnly={readOnly}
            />
          ))}
          {!readOnly ? (
            <Button variant="outline" size="sm" onClick={addAction}>
              <Plus className="mr-1 size-4" />
              Add shortcut
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
