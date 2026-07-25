import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

/**
 * Static tone classes keyed by the Tailwind color stems callers pass as
 * `colorClass` (e.g. 'emerald-500'). Tailwind v4 needs full class names, so
 * never interpolate `bg-${colorClass}/10` — index this map instead.
 */
const COLOR_STEM_STYLES: Record<string, { iconBg: string; badge: string }> = {
  'emerald-500': {
    iconBg: 'bg-emerald-500/10',
    badge: 'border-emerald-500/30 bg-emerald-500/10',
  },
  'indigo-500': {
    iconBg: 'bg-indigo-500/10',
    badge: 'border-indigo-500/30 bg-indigo-500/10',
  },
  'cyan-500': {
    iconBg: 'bg-cyan-500/10',
    badge: 'border-cyan-500/30 bg-cyan-500/10',
  },
  'blue-500': {
    iconBg: 'bg-blue-500/10',
    badge: 'border-blue-500/30 bg-blue-500/10',
  },
  'violet-500': {
    iconBg: 'bg-violet-500/10',
    badge: 'border-violet-500/30 bg-violet-500/10',
  },
  'orange-500': {
    iconBg: 'bg-orange-500/10',
    badge: 'border-orange-500/30 bg-orange-500/10',
  },
};

const DEFAULT_COLOR_STEM_STYLES = {
  iconBg: 'bg-muted',
  badge: 'border-border/60 bg-muted/20',
};

function colorStemStyles(colorClass: string) {
  return COLOR_STEM_STYLES[colorClass] ?? DEFAULT_COLOR_STEM_STYLES;
}

interface StringListSectionProps {
  title: string;
  icon: ReactNode;
  iconColor: string;
  description?: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
  /** Tailwind color stem, e.g. 'orange-500' — must be a COLOR_STEM_STYLES key. */
  colorClass: string;
  /** 'badges' = inline badges; 'list' = stacked rows. */
  displayMode?: 'badges' | 'list';
}

export function StringListSection({
  title,
  icon,
  iconColor,
  description,
  items,
  onChange,
  placeholder,
  colorClass,
  displayMode = 'badges',
}: StringListSectionProps) {
  const [inputValue, setInputValue] = useState('');
  const styles = colorStemStyles(colorClass);

  const addItem = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setInputValue('');
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  };

  return (
    <section className="border-border/60 space-y-2.5 rounded-lg border p-3">
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-md',
            styles.iconBg,
            iconColor
          )}
        >
          {icon}
        </span>
        <h3 className="text-sm leading-tight font-medium">{title}</h3>
      </div>
      {description && (
        <p className="text-muted-foreground text-xs leading-snug">
          {description}
        </p>
      )}

      {displayMode === 'badges' ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, index) => (
            <Badge
              key={`${item}-${index}`}
              variant="secondary"
              className={cn('gap-1', styles.badge)}
            >
              {item}
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="hover:text-destructive"
              >
                <Trash2 className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <div className="space-y-1.5">
          {items.map((item, index) => (
            <div key={`${item}-${index}`} className="flex items-center gap-1.5">
              <div className="border-border/60 bg-muted/20 flex-1 rounded-md border px-2 py-1.5 text-xs">
                {item}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeItem(index)}
                className="text-destructive size-7"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-1.5">
        <Input
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          placeholder={placeholder}
          onKeyDown={handleKeyDown}
          className="h-8"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={addItem}
          className="size-8 shrink-0"
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </section>
  );
}

interface NameDescriptionItem {
  id: string;
  name: string;
  description: string;
}

interface NameDescriptionListSectionProps<T extends NameDescriptionItem> {
  title: string;
  icon: ReactNode;
  /** Tailwind text color class, e.g. 'text-emerald-500'. */
  iconColor: string;
  description?: string;
  items: T[];
  onChange: (items: T[]) => void;
  namePlaceholder: string;
  descriptionPlaceholder: string;
  /** Tailwind color stem, e.g. 'emerald-500'. */
  colorClass: string;
  emptyMessage: string;
  addButtonLabel: string;
  renderExtra?: (
    item: T,
    updateItem: (updates: Partial<T>) => void
  ) => ReactNode;
}

export function NameDescriptionListSection<T extends NameDescriptionItem>({
  title,
  icon,
  iconColor,
  description,
  items,
  onChange,
  namePlaceholder,
  descriptionPlaceholder,
  colorClass,
  emptyMessage,
  addButtonLabel,
  renderExtra,
}: NameDescriptionListSectionProps<T>) {
  const addItem = () => {
    const newItem = {
      id: `item-${Date.now()}`,
      name: '',
      description: '',
    } as T;
    onChange([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<T>) => {
    onChange(
      items.map(item => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  const styles = colorStemStyles(colorClass);

  return (
    <section className="border-border/60 space-y-2.5 rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              'flex size-6 shrink-0 items-center justify-center rounded-md',
              styles.iconBg,
              iconColor
            )}
          >
            {icon}
          </span>
          <div className="min-w-0">
            <h3 className="text-sm leading-tight font-medium">{title}</h3>
            {description && (
              <p className="text-muted-foreground mt-px text-xs leading-snug">
                {description}
              </p>
            )}
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addItem}
          className="h-7 shrink-0 text-xs"
        >
          <Plus className="mr-1 size-3.5" /> {addButtonLabel}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-muted-foreground text-xs italic">{emptyMessage}</p>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <div
              key={item.id}
              className="border-border/60 bg-muted/20 space-y-2 rounded-md border p-2.5"
            >
              <div className="flex items-start gap-1.5">
                <div className="flex-1 space-y-2">
                  <Input
                    value={item.name}
                    onChange={e =>
                      updateItem(item.id, {
                        name: e.target.value,
                      } as Partial<T>)
                    }
                    placeholder={namePlaceholder}
                    className="h-8"
                  />
                  <Textarea
                    value={item.description}
                    onChange={e =>
                      updateItem(item.id, {
                        description: e.target.value,
                      } as Partial<T>)
                    }
                    placeholder={descriptionPlaceholder}
                    rows={2}
                  />
                  {renderExtra?.(item, updates => updateItem(item.id, updates))}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.id)}
                  className="text-destructive size-7"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
