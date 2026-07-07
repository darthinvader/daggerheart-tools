import { ChevronDown, Cog, Plus, Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CampaignMechanic } from '@/lib/schemas/campaign';
import { cn, generateId } from '@/lib/utils';

function itemStorageKey(campaignId: string | undefined, itemId: string) {
  return campaignId
    ? `campaign-mechanic-item:${campaignId}:${itemId}`
    : undefined;
}

function readItemOpen(
  storageKey: string | undefined,
  defaultOpen: boolean
): boolean {
  if (!storageKey || typeof window === 'undefined') return defaultOpen;
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === 'open') return true;
    if (stored === 'closed') return false;
  } catch {
    /* ignore */
  }
  return defaultOpen;
}

function MechanicItemCard({
  mechanic,
  campaignId,
  defaultOpen,
  onChange,
  onRemove,
  onBlur,
}: {
  mechanic: CampaignMechanic;
  campaignId?: string;
  defaultOpen: boolean;
  onChange: (updates: Partial<CampaignMechanic>) => void;
  onRemove: () => void;
  onBlur?: () => void;
}) {
  const storageKey = itemStorageKey(campaignId, mechanic.id);
  const [open, setOpen] = useState(() => readItemOpen(storageKey, defaultOpen));

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, next ? 'open' : 'closed');
      } catch {
        /* ignore */
      }
    },
    [storageKey]
  );

  const updateRule = (index: number, value: string) => {
    const rules = [...mechanic.rules];
    rules[index] = value;
    onChange({ rules });
  };

  const addRule = () => onChange({ rules: [...mechanic.rules, ''] });

  const removeRule = (index: number) => {
    onChange({ rules: mechanic.rules.filter((_, i) => i !== index) });
  };

  const preview =
    mechanic.description.trim() ||
    mechanic.rules.find(r => r.trim()) ||
    'No rules yet';

  return (
    <Collapsible open={open} onOpenChange={handleOpenChange}>
      <div className="bg-muted/20 overflow-hidden rounded-lg border">
        <div className="flex items-start gap-1 p-2">
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className="hover:bg-muted/50 flex min-w-0 flex-1 items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors"
            >
              <ChevronDown
                className={cn(
                  'text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform',
                  open && 'rotate-180'
                )}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Cog className="size-3.5 shrink-0 text-violet-500" />
                  <p className="truncate text-sm font-medium">
                    {mechanic.name.trim() || 'Untitled mechanic'}
                  </p>
                  {mechanic.rules.length > 0 ? (
                    <span className="text-muted-foreground text-[10px] tabular-nums">
                      {mechanic.rules.length} rule
                      {mechanic.rules.length === 1 ? '' : 's'}
                    </span>
                  ) : null}
                </div>
                {!open ? (
                  <p className="text-muted-foreground mt-0.5 line-clamp-1 text-xs">
                    {preview}
                  </p>
                ) : null}
              </div>
            </button>
          </CollapsibleTrigger>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            onClick={onRemove}
            aria-label="Remove mechanic"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
        <CollapsibleContent>
          <div className="space-y-3 border-t px-3 py-3">
            <div>
              <Label className="text-xs">Name</Label>
              <Input
                value={mechanic.name}
                onChange={e => onChange({ name: e.target.value })}
                onBlur={onBlur}
                className="mt-1"
                placeholder="e.g. Corruption from the Witherwild"
              />
            </div>
            <div>
              <Label className="text-xs">Summary</Label>
              <Textarea
                value={mechanic.description}
                onChange={e => onChange({ description: e.target.value })}
                onBlur={onBlur}
                rows={2}
                className="mt-1"
                placeholder="When to use this mechanic and what you need at the table…"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Rules</Label>
              {mechanic.rules.map((rule, index) => (
                <div key={index} className="flex gap-2">
                  <span className="text-muted-foreground mt-2.5 w-4 shrink-0 text-xs tabular-nums">
                    {index + 1}.
                  </span>
                  <Textarea
                    value={rule}
                    onChange={e => updateRule(index, e.target.value)}
                    onBlur={onBlur}
                    rows={2}
                    placeholder={`Step ${index + 1}`}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-9 shrink-0"
                    onClick={() => removeRule(index)}
                    aria-label="Remove rule"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addRule}
              >
                <Plus className="mr-1.5 size-3.5" />
                Add rule
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

interface EditableMechanicsProps {
  mechanics: CampaignMechanic[];
  onChange: (mechanics: CampaignMechanic[]) => void;
  onBlur?: () => void;
  campaignId?: string;
}

export function EditableMechanics({
  mechanics,
  onChange,
  onBlur,
  campaignId,
}: EditableMechanicsProps) {
  const addMechanic = () => {
    onChange([
      ...mechanics,
      {
        id: `mechanic-${generateId()}`,
        name: '',
        description: '',
        rules: [''],
      },
    ]);
  };

  const updateMechanic = (id: string, updates: Partial<CampaignMechanic>) => {
    onChange(mechanics.map(m => (m.id === id ? { ...m, ...updates } : m)));
  };

  const removeMechanic = (id: string) => {
    onChange(mechanics.filter(m => m.id !== id));
  };

  const defaultItemOpen = mechanics.length <= 1;

  return (
    <div className="space-y-3">
      {mechanics.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No house rules yet. Import from a published frame or add your own
          mechanics.
        </p>
      ) : (
        <div className="space-y-2">
          {mechanics.map(mechanic => (
            <MechanicItemCard
              key={mechanic.id}
              mechanic={mechanic}
              campaignId={campaignId}
              defaultOpen={defaultItemOpen}
              onChange={updates => updateMechanic(mechanic.id, updates)}
              onRemove={() => removeMechanic(mechanic.id)}
              onBlur={onBlur}
            />
          ))}
        </div>
      )}
      <Button type="button" variant="outline" size="sm" onClick={addMechanic}>
        <Plus className="mr-1.5 size-3.5" />
        Add mechanic
      </Button>
    </div>
  );
}
