import type { AnyFieldApi } from '@tanstack/react-form';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { IdentityTraitSwatch } from '@/components/identity/identity-trait-swatch';
import { IdentityTraitTile } from '@/components/identity/identity-trait-tile';
import { FormField } from '@/components/shared/form-fields';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  getTraitVisual,
  type IdentityTraitVisualKind,
} from '@/lib/utils/identity-trait-visuals';

interface FormProps {
  Field: React.ComponentType<{
    name: string;
    children: (field: AnyFieldApi) => React.ReactNode;
  }>;
}

interface SelectableTraitFieldProps {
  name: string;
  label: string;
  htmlFor: string;
  placeholder: string;
  suggestions: readonly string[];
  form: FormProps;
  visualKind?: IdentityTraitVisualKind;
  variant?: 'default' | 'tile';
  tone?: string;
  traitIcon?: LucideIcon;
}

function TraitSuggestionButton({
  suggestion,
  selected,
  visualKind,
  onSelect,
  studio,
}: {
  suggestion: string;
  selected: boolean;
  visualKind?: IdentityTraitVisualKind;
  onSelect: () => void;
  studio?: boolean;
}) {
  const visual = visualKind ? getTraitVisual(visualKind, suggestion) : null;

  return (
    <button
      type="button"
      className={cn(
        studio
          ? 'combat-build-suggestion identity-trait-suggestion min-h-11'
          : 'hover:bg-muted identity-trait-suggestion min-h-11 w-full px-3 py-2 text-left text-sm',
        !studio && selected && 'bg-muted/50 font-medium'
      )}
      onMouseDown={onSelect}
    >
      {visual ? <IdentityTraitSwatch visual={visual} size="sm" /> : null}
      <span>{suggestion}</span>
    </button>
  );
}

function TraitSuggestionsList({
  suggestions,
  currentValue,
  visualKind,
  studio,
  onSelect,
  className,
}: {
  suggestions: readonly string[];
  currentValue: string;
  visualKind?: IdentityTraitVisualKind;
  studio?: boolean;
  onSelect: (value: string) => void;
  className?: string;
}) {
  if (suggestions.length === 0) return null;

  return (
    <div className={className}>
      {suggestions.map(suggestion => (
        <TraitSuggestionButton
          key={suggestion}
          suggestion={suggestion}
          selected={suggestion === currentValue}
          visualKind={visualKind}
          studio={studio}
          onSelect={() => onSelect(suggestion)}
        />
      ))}
    </div>
  );
}

export function SelectableTraitField({
  name,
  label,
  htmlFor,
  placeholder,
  suggestions,
  form,
  visualKind,
  variant = 'default',
  tone = '',
  traitIcon,
}: SelectableTraitFieldProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
    };
  }, []);

  const scheduleBlur = (onBlur: () => void) => {
    onBlur();
    blurTimeoutRef.current = setTimeout(() => setShowSuggestions(false), 200);
  };

  return (
    <form.Field name={name}>
      {(field: AnyFieldApi) => {
        const currentValue = (field.state.value as string) ?? '';
        const filteredSuggestions = currentValue.trim()
          ? suggestions.filter(s =>
              s.toLowerCase().includes(currentValue.toLowerCase())
            )
          : [...suggestions];

        const handleSelect = (suggestion: string) => {
          field.handleChange(suggestion);
          setShowSuggestions(false);
        };

        if (variant === 'tile') {
          return (
            <div className="relative">
              <IdentityTraitTile
                as="label"
                label={label}
                tone={tone}
                visualKind={visualKind}
                value={currentValue}
                Icon={traitIcon}
              >
                <input
                  id={htmlFor}
                  className="identity-edit-trait-input"
                  placeholder={placeholder}
                  value={currentValue}
                  onChange={e => {
                    field.handleChange(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => scheduleBlur(field.handleBlur)}
                />
              </IdentityTraitTile>
              {showSuggestions && filteredSuggestions.length > 0 ? (
                <TraitSuggestionsList
                  suggestions={filteredSuggestions}
                  currentValue={currentValue}
                  visualKind={visualKind}
                  studio
                  onSelect={handleSelect}
                  className="combat-build-suggestions identity-edit-trait-suggestions"
                />
              ) : null}
            </div>
          );
        }

        return (
          <FormField
            label={label}
            htmlFor={htmlFor}
            error={field.state.meta.errors.join(', ')}
          >
            <div className="relative">
              <Input
                id={htmlFor}
                placeholder={placeholder}
                value={currentValue}
                onChange={e => {
                  field.handleChange(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => scheduleBlur(field.handleBlur)}
              />
              {showSuggestions && filteredSuggestions.length > 0 ? (
                <TraitSuggestionsList
                  suggestions={filteredSuggestions}
                  currentValue={currentValue}
                  visualKind={visualKind}
                  onSelect={handleSelect}
                  className="bg-popover absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border shadow-md"
                />
              ) : null}
            </div>
          </FormField>
        );
      }}
    </form.Field>
  );
}
