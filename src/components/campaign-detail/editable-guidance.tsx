import { ChevronDown, Plus, Trash2 } from 'lucide-react';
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
import type { CampaignGuidance } from '@/lib/schemas/campaign';
import { cn, generateId } from '@/lib/utils';

type GuidanceType = CampaignGuidance['type'];

function itemStorageKey(campaignId: string | undefined, itemId: string) {
  return campaignId
    ? `campaign-guidance-item:${campaignId}:${itemId}`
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

function GuidanceItemCard({
  item,
  campaignId,
  defaultOpen,
  onChange,
  onRemove,
  onBlur,
}: {
  item: CampaignGuidance;
  campaignId?: string;
  defaultOpen: boolean;
  onChange: (updates: Partial<CampaignGuidance>) => void;
  onRemove: () => void;
  onBlur?: () => void;
}) {
  const storageKey = itemStorageKey(campaignId, item.id);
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

  const updateQuestion = (index: number, value: string) => {
    const questions = [...item.questions];
    questions[index] = value;
    onChange({ questions });
  };

  const addQuestion = () => {
    onChange({ questions: [...item.questions, ''] });
  };

  const removeQuestion = (index: number) => {
    onChange({ questions: item.questions.filter((_, i) => i !== index) });
  };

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
                <p className="truncate text-sm font-medium">
                  {item.name.trim() || 'Untitled guidance'}
                </p>
                {!open && item.description ? (
                  <p className="text-muted-foreground mt-0.5 line-clamp-1 text-xs">
                    {item.description}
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
            aria-label="Remove guidance"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
        <CollapsibleContent>
          <div className="space-y-3 border-t px-3 py-3">
            <div>
              <Label className="text-xs">Name</Label>
              <Input
                value={item.name}
                onChange={e => onChange({ name: e.target.value })}
                onBlur={onBlur}
                className="mt-1"
                placeholder="e.g. Loreborne and Highborne"
              />
            </div>
            <div>
              <Label className="text-xs">Description</Label>
              <Textarea
                value={item.description}
                onChange={e => onChange({ description: e.target.value })}
                onBlur={onBlur}
                rows={3}
                className="mt-1"
                placeholder="Setting-specific notes for this community, ancestry, or class..."
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Character questions</Label>
              {item.questions.map((question, index) => (
                <div key={index} className="flex gap-2">
                  <Textarea
                    value={question}
                    onChange={e => updateQuestion(index, e.target.value)}
                    onBlur={onBlur}
                    rows={2}
                    placeholder={`Question ${index + 1}`}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-9 shrink-0"
                    onClick={() => removeQuestion(index)}
                    aria-label="Remove question"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addQuestion}
              >
                <Plus className="mr-1.5 size-3.5" />
                Add question
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

interface EditableGuidanceGroupProps {
  type: GuidanceType;
  label: string;
  items: CampaignGuidance[];
  onChange: (items: CampaignGuidance[]) => void;
  onBlur?: () => void;
  campaignId?: string;
  /** Collapse new/extra items by default when the list is long */
  compactWhenMany?: boolean;
}

export function EditableGuidanceGroup({
  type,
  label,
  items,
  onChange,
  onBlur,
  campaignId,
  compactWhenMany = true,
}: EditableGuidanceGroupProps) {
  const addItem = () => {
    onChange([
      ...items,
      {
        id: `${type}-${generateId()}`,
        type,
        name: '',
        description: '',
        questions: [],
      },
    ]);
  };

  const updateItem = (id: string, updates: Partial<CampaignGuidance>) => {
    onChange(
      items.map(item => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  const defaultItemOpen = !(compactWhenMany && items.length > 1);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          {label}
        </h4>
        <span className="text-muted-foreground text-xs tabular-nums">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No {label.toLowerCase()} yet. Add entries or import from a published
          frame.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <GuidanceItemCard
              key={item.id}
              item={item}
              campaignId={campaignId}
              defaultOpen={defaultItemOpen}
              onChange={updates => updateItem(item.id, updates)}
              onRemove={() => removeItem(item.id)}
              onBlur={onBlur}
            />
          ))}
        </div>
      )}
      <Button type="button" variant="outline" size="sm" onClick={addItem}>
        <Plus className="mr-1.5 size-3.5" />
        Add {label.toLowerCase().replace(/ guidance$/, '')}
      </Button>
    </div>
  );
}
