import { Monitor, Moon, Sun } from 'lucide-react';

import {
  type AccentTheme,
  type Theme,
  useTheme,
} from '@/components/providers/theme';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const accentOptions: {
  value: AccentTheme;
  label: string;
  color: string;
}[] = [
  { value: 'classic', label: 'Classic', color: 'bg-blue-500' },
  { value: 'parchment', label: 'Parchment', color: 'bg-amber-500' },
  { value: 'crimson', label: 'Crimson', color: 'bg-red-500' },
  { value: 'arcane', label: 'Arcane', color: 'bg-purple-500' },
];

const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Auto', icon: Monitor },
];

export function MobileNavPreferences() {
  const { accentTheme, setAccentTheme, theme, setTheme } = useTheme();

  return (
    <div className="bg-muted/30 space-y-4 border-t px-4 py-4">
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        Appearance
      </p>

      <div className="space-y-2">
        <p className="text-sm font-medium">Accent</p>
        <div className="grid grid-cols-4 gap-2">
          {accentOptions.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => setAccentTheme(option.value)}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-lg border px-1 py-2 text-[10px] font-medium transition-colors',
                accentTheme === option.value
                  ? 'border-primary bg-accent text-accent-foreground'
                  : 'bg-background hover:bg-accent/60 border-transparent'
              )}
              aria-label={`Accent: ${option.label}`}
              aria-pressed={accentTheme === option.value}
            >
              <span
                className={cn('size-5 rounded-full', option.color)}
                aria-hidden="true"
              />
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Theme</p>
        <div className="bg-background grid grid-cols-3 gap-1 rounded-lg border p-1">
          {themeOptions.map(option => {
            const Icon = option.icon;
            return (
              <Button
                key={option.value}
                type="button"
                variant={theme === option.value ? 'secondary' : 'ghost'}
                size="sm"
                className="h-9 gap-1.5 text-xs"
                onClick={() => setTheme(option.value)}
                aria-pressed={theme === option.value}
              >
                <Icon className="size-3.5" aria-hidden />
                {option.label}
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
