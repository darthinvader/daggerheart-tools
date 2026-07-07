import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface StringListSectionProps {
  title: string;
  icon: ReactNode;
  iconColor: string;
  description?: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
  /** Tailwind color stem, e.g. 'orange-500' (used as border-${colorClass}/30). */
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
    <section
      className={`space-y-4 rounded-lg border border-${colorClass}/30 bg-${colorClass}/10 p-4`}
    >
      <h3 className="flex items-center gap-2 font-semibold">
        <span className={iconColor}>{icon}</span> {title}
      </h3>
      {description && (
        <p className="text-muted-foreground text-sm">{description}</p>
      )}

      {displayMode === 'badges' ? (
        <div className="flex flex-wrap gap-2">
          {items.map((item, index) => (
            <Badge
              key={`${item}-${index}`}
              variant="secondary"
              className={`gap-1 border-${colorClass}/50 bg-${colorClass}/20`}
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
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={`${item}-${index}`} className="flex items-center gap-2">
              <div
                className={`bg-background/50 flex-1 rounded border border-${colorClass}/20 p-2 text-sm`}
              >
                {item}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeItem(index)}
                className="text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          placeholder={placeholder}
          onKeyDown={handleKeyDown}
        />
        <Button type="button" variant="outline" size="icon" onClick={addItem}>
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

  return (
    <section
      className={`space-y-4 rounded-lg border border-${colorClass}/30 bg-${colorClass}/10 p-4`}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-semibold">
            <span className={iconColor}>{icon}</span> {title}
          </h3>
          {description && (
            <p className="text-muted-foreground text-sm">{description}</p>
          )}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addItem}>
          <Plus className="mr-1 size-4" /> {addButtonLabel}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm italic">{emptyMessage}</p>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <div
              key={item.id}
              className={`bg-background/50 space-y-2 rounded-lg border border-${colorClass}/20 p-3`}
            >
              <div className="flex items-start gap-2">
                <div className="flex-1 space-y-2">
                  <Input
                    value={item.name}
                    onChange={e =>
                      updateItem(item.id, {
                        name: e.target.value,
                      } as Partial<T>)
                    }
                    placeholder={namePlaceholder}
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
                  className="text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
