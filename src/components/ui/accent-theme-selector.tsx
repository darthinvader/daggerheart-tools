import { ChevronDown } from 'lucide-react';

import { type AccentTheme, useTheme } from '@/components/providers/theme';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const accentOptions: { value: AccentTheme; label: string; color: string }[] = [
  { value: 'classic', label: 'Classic', color: 'bg-blue-500' },
  { value: 'parchment', label: 'Parchment', color: 'bg-amber-500' },
  { value: 'crimson', label: 'Crimson', color: 'bg-red-500' },
  { value: 'arcane', label: 'Arcane', color: 'bg-purple-500' },
];

export function AccentThemeSelector() {
  const { accentTheme, setAccentTheme } = useTheme();
  const activeOption =
    accentOptions.find(option => option.value === accentTheme) ??
    accentOptions[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 px-2"
          aria-label={`Accent theme: ${activeOption.label}`}
        >
          <span
            className={cn('size-3.5 shrink-0 rounded-full', activeOption.color)}
            aria-hidden="true"
          />
          <span className="hidden xl:inline">{activeOption.label}</span>
          <ChevronDown className="text-muted-foreground size-3.5" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Accent theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={accentTheme}
          onValueChange={value => setAccentTheme(value as AccentTheme)}
        >
          {accentOptions.map(option => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              <span
                className={cn('size-3 rounded-full', option.color)}
                aria-hidden="true"
              />
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
