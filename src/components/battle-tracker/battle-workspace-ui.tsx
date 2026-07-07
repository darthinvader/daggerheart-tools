import type { LucideIcon } from 'lucide-react';
import { Check, Loader2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  BATTLE_STATUS_COLORS,
  BATTLE_STATUS_ICONS,
} from '@/lib/battle-status-config';
import { cn } from '@/lib/utils';

export type BattleWorkspaceStatus =
  | 'planning'
  | 'active'
  | 'paused'
  | 'completed';

export function BattleStatusBadge({
  status,
  className,
}: {
  status: BattleWorkspaceStatus | string;
  className?: string;
}) {
  const colorClass =
    BATTLE_STATUS_COLORS[status] ?? BATTLE_STATUS_COLORS.planning;
  const icon = BATTLE_STATUS_ICONS[status] ?? BATTLE_STATUS_ICONS.planning;

  return (
    <Badge
      variant="outline"
      className={cn(
        'h-6 gap-1 border px-2 text-xs font-medium capitalize',
        colorClass,
        className
      )}
    >
      {icon}
      {status}
    </Badge>
  );
}

export function BattleSaveIndicator({
  isSaving,
  isDirty,
  isAutoSaveEnabled,
  isPersisted,
}: {
  isSaving: boolean;
  isDirty: boolean;
  isAutoSaveEnabled: boolean;
  isPersisted?: boolean;
}) {
  if (isSaving) {
    return (
      <Badge variant="outline" className="gap-1 text-xs">
        <Loader2 className="size-3 animate-spin" />
        Saving...
      </Badge>
    );
  }

  if (isDirty && !isAutoSaveEnabled) {
    return (
      <Badge
        variant="outline"
        className="border-amber-300 text-xs text-amber-600 dark:text-amber-400"
      >
        Unsaved
      </Badge>
    );
  }

  if (isAutoSaveEnabled) {
    return (
      <Badge
        variant="outline"
        className="gap-1 border-green-300 text-xs text-green-600 dark:text-green-400"
      >
        <Check className="size-3" />
        Auto-save
      </Badge>
    );
  }

  if (isPersisted) {
    return (
      <Badge variant="outline" className="text-muted-foreground text-xs">
        Saved
      </Badge>
    );
  }

  return null;
}

export function BattleStatChip({
  icon: Icon,
  label,
  value,
  tone = 'neutral',
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  tone?: 'blue' | 'rose' | 'amber' | 'neutral';
}) {
  const toneClass = {
    blue: 'border-blue-500/25 bg-blue-500/8 text-blue-700 dark:text-blue-300',
    rose: 'border-rose-500/25 bg-rose-500/8 text-rose-700 dark:text-rose-300',
    amber:
      'border-amber-500/25 bg-amber-500/8 text-amber-700 dark:text-amber-300',
    neutral: 'border-border/60 bg-muted/30 text-foreground',
  }[tone];

  return (
    <div
      className={cn(
        'flex min-w-[5.5rem] flex-col gap-0.5 rounded-xl border px-3 py-2',
        toneClass
      )}
    >
      <span className="text-muted-foreground flex items-center gap-1 text-[10px] font-semibold tracking-wide uppercase">
        <Icon className="size-3 opacity-80" />
        {label}
      </span>
      <span className="text-lg leading-none font-bold tabular-nums">
        {value}
      </span>
    </div>
  );
}

export function BattleWorkspaceHero({
  eyebrow,
  title,
  description,
  badges,
  stats,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  badges?: React.ReactNode;
  stats?: React.ReactNode;
}) {
  return (
    <div className="battle-workspace-hero">
      <div className="battle-workspace-hero-glow" aria-hidden />
      <div className="battle-workspace-hero-inner">
        <div className="min-w-0 space-y-2">
          <p className="battle-workspace-hero-eyebrow">{eyebrow}</p>
          <div className="battle-workspace-hero-title">{title}</div>
          {description ? (
            <p className="battle-workspace-hero-lead">{description}</p>
          ) : null}
          {badges ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {badges}
            </div>
          ) : null}
        </div>
        {stats ? (
          <div className="battle-workspace-stats flex flex-wrap gap-2">
            {stats}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function BattleSaveTooltip({
  isSaving,
  isDirty,
  isAutoSaveEnabled,
  mode,
  children,
}: {
  isSaving: boolean;
  isDirty: boolean;
  isAutoSaveEnabled: boolean;
  mode: 'standalone' | 'campaign';
  children: React.ReactNode;
}) {
  let content: React.ReactNode = null;

  if (isSaving) {
    content =
      mode === 'campaign' ? (
        <p>Saving battle to campaign...</p>
      ) : (
        <p>Saving encounter...</p>
      );
  } else if (isDirty && !isAutoSaveEnabled) {
    content =
      mode === 'campaign' ? (
        <p>Unsaved changes. Start the battle for auto-save or save manually.</p>
      ) : (
        <p>Unsaved changes. Save to keep your encounter.</p>
      );
  } else if (isAutoSaveEnabled) {
    content = (
      <p>
        Changes auto-save every 3 seconds while the battle is active or paused.
      </p>
    );
  }

  if (!content) return children;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent>{content}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
