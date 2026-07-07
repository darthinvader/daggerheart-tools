import { BookOpen, ChefHat, type LucideIcon, Package } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import type { FlavorType } from '@/lib/schemas/beast-feast-cooking';
import { FLAVOR_DIE_MAP } from '@/lib/schemas/beast-feast-cooking';
import { cn } from '@/lib/utils';

export const FLAVOR_BADGE_CLASSES: Record<FlavorType, string> = {
  Sweet:
    'bg-pink-500/15 text-pink-800 dark:text-pink-200 border-pink-500/35 shadow-[inset_0_1px_0_oklch(1_0_0/0.08)]',
  Salty:
    'bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-500/35 shadow-[inset_0_1px_0_oklch(1_0_0/0.08)]',
  Bitter:
    'bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border-emerald-500/35 shadow-[inset_0_1px_0_oklch(1_0_0/0.08)]',
  Sour: 'bg-yellow-500/15 text-yellow-900 dark:text-yellow-200 border-yellow-500/35 shadow-[inset_0_1px_0_oklch(1_0_0/0.08)]',
  Savory:
    'bg-orange-500/15 text-orange-900 dark:text-orange-200 border-orange-500/35 shadow-[inset_0_1px_0_oklch(1_0_0/0.08)]',
  Weird:
    'bg-violet-500/15 text-violet-900 dark:text-violet-200 border-violet-500/35 shadow-[inset_0_1px_0_oklch(1_0_0/0.08)]',
};

export const FLAVOR_STRIPE_CLASSES: Record<FlavorType, string> = {
  Sweet: 'bg-pink-500',
  Salty: 'bg-amber-500',
  Bitter: 'bg-emerald-500',
  Sour: 'bg-yellow-500',
  Savory: 'bg-orange-500',
  Weird: 'bg-violet-500',
};

export const MEAL_QUALITY_CLASSES = {
  Poor: 'bg-stone-500/15 text-stone-700 dark:text-stone-300 border-stone-500/30',
  Decent: 'bg-sky-500/15 text-sky-800 dark:text-sky-200 border-sky-500/35',
  Good: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-emerald-500/35',
  Excellent:
    'bg-amber-500/20 text-amber-900 dark:text-amber-100 border-amber-400/50',
} as const;

export const CAVE_LAYER_CLASSES = {
  Shallows:
    'bg-lime-500/15 text-lime-900 dark:text-lime-200 border-lime-500/35',
  Twilight:
    'bg-indigo-500/15 text-indigo-900 dark:text-indigo-200 border-indigo-500/35',
  Abyss:
    'bg-fuchsia-500/15 text-fuchsia-900 dark:text-fuchsia-200 border-fuchsia-500/35',
  Hadral: 'bg-rose-500/15 text-rose-900 dark:text-rose-200 border-rose-500/35',
} as const;

export function FlavorBadge({
  flavor,
  strength,
  compact = false,
}: {
  flavor: FlavorType;
  strength: number;
  compact?: boolean;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'font-medium',
        compact ? 'px-1.5 py-0 text-[10px]' : 'text-xs',
        FLAVOR_BADGE_CLASSES[flavor]
      )}
    >
      {flavor} ({FLAVOR_DIE_MAP[flavor]}) ×{strength}
    </Badge>
  );
}

export function QualityBadge({
  quality,
}: {
  quality: keyof typeof MEAL_QUALITY_CLASSES;
}) {
  return (
    <Badge variant="outline" className={MEAL_QUALITY_CLASSES[quality]}>
      {quality}
    </Badge>
  );
}

export function CaveLayerBadge({
  layer,
}: {
  layer: keyof typeof CAVE_LAYER_CLASSES;
}) {
  return (
    <Badge
      variant="outline"
      className={cn('text-xs', CAVE_LAYER_CLASSES[layer])}
    >
      {layer}
    </Badge>
  );
}

export function BeastFeastStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
}) {
  return (
    <div className="beast-feast-stat">
      <div className="beast-feast-stat-icon">
        <Icon className="size-4" aria-hidden />
      </div>
      <div>
        <div className="beast-feast-stat-value">{value}</div>
        <div className="beast-feast-stat-label">{label}</div>
      </div>
    </div>
  );
}

export function BeastFeastPanel({
  title,
  description,
  icon: Icon,
  accent = 'default',
  children,
  className,
  headerAction,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  accent?: 'default' | 'cook' | 'pantry' | 'book';
  children: ReactNode;
  className?: string;
  headerAction?: ReactNode;
}) {
  return (
    <section
      className={cn(
        'beast-feast-panel',
        accent !== 'default' && `beast-feast-panel--${accent}`,
        className
      )}
    >
      <header className="beast-feast-panel-header">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {Icon && (
              <span className="beast-feast-panel-icon" aria-hidden>
                <Icon className="size-4" />
              </span>
            )}
            <h3 className="beast-feast-panel-title">{title}</h3>
          </div>
          {description && (
            <p className="beast-feast-panel-description">{description}</p>
          )}
        </div>
        {headerAction}
      </header>
      <div className="beast-feast-panel-body">{children}</div>
    </section>
  );
}

export function BeastFeastHero({
  saving,
  ingredientCount,
  recipeCount,
  mealCount,
}: {
  saving: boolean;
  ingredientCount: number;
  recipeCount: number;
  mealCount: number;
}) {
  return (
    <div className="beast-feast-hero">
      <div className="beast-feast-hero-glow" aria-hidden />
      <div className="beast-feast-hero-inner">
        <div className="space-y-2">
          <p className="beast-feast-hero-eyebrow">
            Plover Caves · Downtime Cooking
          </p>
          <h2 className="beast-feast-hero-title">Beast Feast Kitchen</h2>
          <p className="beast-feast-hero-lead">
            Hunt beasts, gather blooms, and cook meals that clear HP and Stress.
            Open the Rulebook for full tables, GM tips, and harvest tools.
          </p>
          {saving && (
            <Badge
              variant="outline"
              className="border-amber-400/40 bg-amber-500/10 text-amber-900 dark:text-amber-100"
            >
              Saving…
            </Badge>
          )}
        </div>
        <div className="beast-feast-hero-stats">
          <BeastFeastStat
            label="Pantry"
            value={ingredientCount}
            icon={Package}
          />
          <BeastFeastStat label="Recipes" value={recipeCount} icon={BookOpen} />
          <BeastFeastStat
            label="Meals cooked"
            value={mealCount}
            icon={ChefHat}
          />
        </div>
      </div>
    </div>
  );
}
