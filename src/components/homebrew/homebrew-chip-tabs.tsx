/**
 * Homebrew Chip Tabs
 *
 * Canonical chip-tab renderer for homebrew surfaces (dashboard tabs, browse
 * tabs, official category tabs). Plain controlled buttons — no Radix Tabs
 * context required; consumers wire their own state. Idiom matches the GM
 * filter chips (battles-hub).
 */
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import {
  HOMEBREW_TONE_ICON_CLASSES,
  type HomebrewTone,
} from './homebrew-list-config';

export interface HomebrewChipTabItem {
  value: string;
  label: string;
  /** Optional leading icon. */
  icon?: LucideIcon;
  /** Optional trailing count badge (hidden when undefined). */
  count?: number;
  /** Tone for the icon square and the active count badge. */
  tone?: HomebrewTone;
}

export interface HomebrewChipTabsProps {
  items: HomebrewChipTabItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

export function HomebrewChipTabs({
  items,
  value,
  onValueChange,
  className,
}: HomebrewChipTabsProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {items.map(item => {
        const isActive = item.value === value;
        const Icon = item.icon;
        const toneClasses = item.tone
          ? HOMEBREW_TONE_ICON_CLASSES[item.tone]
          : undefined;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onValueChange(item.value)}
            className={cn(
              'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors',
              isActive
                ? 'bg-muted text-foreground ring-primary/20 ring-1'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            )}
          >
            {Icon ? (
              <span
                className={cn(
                  'flex items-center justify-center rounded-sm',
                  toneClasses
                )}
              >
                <Icon className="size-3.5" aria-hidden />
              </span>
            ) : null}
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'rounded px-1 text-[10px] leading-4 font-medium tabular-nums',
                  isActive
                    ? (toneClasses ?? 'bg-background/60')
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
