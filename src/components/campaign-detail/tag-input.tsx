import { Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type TagVariant = 'default' | 'violet' | 'rose' | 'amber' | 'sky';

const TAG_VARIANTS: Record<TagVariant, string> = {
  default: 'bg-secondary text-secondary-foreground',
  violet: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
  rose: 'bg-rose-500/12 text-rose-700 dark:text-rose-300',
  amber: 'bg-amber-500/12 text-amber-800 dark:text-amber-300',
  sky: 'bg-sky-500/12 text-sky-700 dark:text-sky-300',
};

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  onBlur?: () => void;
  suggestions?: readonly string[];
  placeholder?: string;
  variant?: TagVariant;
}

export function TagInput({
  tags,
  onChange,
  onBlur,
  suggestions,
  placeholder,
  variant = 'default',
}: TagInputProps) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
    };
  }, []);

  const filteredSuggestions =
    suggestions?.filter(
      s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)
    ) ?? [];

  const quickSuggestions =
    suggestions?.filter(s => !tags.includes(s)).slice(0, 8) ?? [];

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput('');
    setShowSuggestions(false);
  };

  const removeTag = (tag: string) => {
    onChange(tags.filter(t => t !== tag));
  };

  return (
    <div className="space-y-3">
      <div
        className={cn(
          'bg-background/80 focus-within:ring-ring/40 flex min-h-10 flex-wrap gap-1.5 rounded-lg border p-2 transition-shadow focus-within:ring-2',
          tags.length === 0 && 'items-center'
        )}
      >
        {tags.map(tag => (
          <Badge
            key={tag}
            variant="secondary"
            className={cn(
              'gap-1 rounded-md pr-1 font-normal',
              TAG_VARIANTS[variant]
            )}
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:bg-background/40 ml-0.5 rounded-full p-0.5"
              aria-label={`Remove ${tag}`}
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
        <Input
          value={input}
          onChange={e => {
            setInput(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => {
            blurTimeoutRef.current = setTimeout(
              () => setShowSuggestions(false),
              200
            );
            onBlur?.();
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' && input.trim()) {
              e.preventDefault();
              addTag(input);
            }
            if (e.key === 'Backspace' && !input && tags.length > 0) {
              removeTag(tags[tags.length - 1]!);
            }
          }}
          placeholder={
            tags.length === 0
              ? (placeholder ?? 'Type and press Enter')
              : 'Add more…'
          }
          className="h-7 min-w-[8rem] flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
        />
      </div>

      {showSuggestions && filteredSuggestions.length > 0 ? (
        <div className="bg-popover z-10 max-h-48 overflow-auto rounded-lg border shadow-md">
          {filteredSuggestions.map(suggestion => (
            <button
              key={suggestion}
              type="button"
              className="hover:bg-muted w-full px-3 py-2 text-left text-sm"
              onMouseDown={() => addTag(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}

      {tags.length === 0 && quickSuggestions.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-muted-foreground w-full text-[11px] font-medium">
            Quick add
          </span>
          {quickSuggestions.map(suggestion => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addTag(suggestion)}
              className="border-border/60 bg-muted/40 hover:bg-muted inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors"
            >
              <Plus className="size-3" />
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
