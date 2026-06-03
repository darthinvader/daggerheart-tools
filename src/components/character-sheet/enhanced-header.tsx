import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Cloud,
  CloudOff,
  Crown,
  Loader2,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

interface EnhancedHeaderProps {
  characterName: string;
  characterTitle?: string;
  className?: string;
  level: number;
  tier: number;
  readOnly: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  campaignSection?: ReactNode;
  settingsSection?: ReactNode;
  undoControls?: ReactNode;
}

const tierColors: Record<number, string> = {
  1: 'bg-tier-1',
  2: 'bg-tier-2',
  3: 'bg-tier-3',
  4: 'bg-tier-4',
};

const tierGlow: Record<number, string> = {
  1: 'shadow-[0_0_20px_-4px_var(--tier-1)]',
  2: 'shadow-[0_0_20px_-4px_var(--tier-2)]',
  3: 'shadow-[0_0_20px_-4px_var(--tier-3)]',
  4: 'shadow-[0_0_20px_-4px_var(--tier-4)]',
};

const tierLabels: Record<number, string> = {
  1: 'Adventurer',
  2: 'Veteran',
  3: 'Hero',
  4: 'Legend',
};

const tierIcons: Record<number, typeof Shield> = {
  1: Shield,
  2: Swords,
  3: Crown,
  4: Sparkles,
};

/* ── Sub-components ─────────────────────────────────────────────── */

function LevelBadge({ level, tier }: { level: number; tier: number }) {
  const bg = tierColors[tier] ?? tierColors[1];
  const glow = tierGlow[tier] ?? tierGlow[1];
  const TierIcon = tierIcons[tier] ?? Shield;

  return (
    <SmartTooltip
      content={`Level ${level} · Tier ${tier} — ${tierLabels[tier] ?? 'Adventurer'}`}
    >
      <div className="group relative">
        {/* Ambient glow behind badge */}
        <div
          className={cn(
            'absolute inset-0 rounded-2xl opacity-30 blur-lg transition-opacity duration-500 group-hover:opacity-50',
            bg
          )}
        />
        <div
          className={cn(
            'level-badge relative flex flex-col items-center justify-center text-white',
            bg,
            glow
          )}
        >
          <span className="text-lg leading-none font-bold">{level}</span>
        </div>
        <div
          className={cn(
            'level-badge-tier-label flex items-center gap-0.5 text-white',
            bg,
            'opacity-95'
          )}
        >
          <TierIcon className="size-2.5" />
          <span>T{tier}</span>
        </div>
      </div>
    </SmartTooltip>
  );
}

function SaveIndicator({
  isSaving,
  lastSaved,
}: {
  isSaving: boolean;
  lastSaved: Date | null;
}) {
  if (isSaving) {
    return (
      <div className="bg-muted text-muted-foreground flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs">
        <Loader2 className="size-3.5 animate-spin" />
        <span className="hidden sm:inline">Saving…</span>
      </div>
    );
  }

  if (lastSaved) {
    return (
      <SmartTooltip content={`Last saved: ${lastSaved.toLocaleTimeString()}`}>
        <div className="flex items-center gap-1.5 rounded-full bg-green-500/10 px-2.5 py-1 text-xs text-green-600 dark:text-green-400">
          <Cloud className="size-3.5" />
          <span className="hidden sm:inline">Saved</span>
        </div>
      </SmartTooltip>
    );
  }

  return (
    <div className="bg-muted text-muted-foreground flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs">
      <CloudOff className="size-3.5" />
      <span className="hidden sm:inline">Not saved</span>
    </div>
  );
}

/* ── Main Header ────────────────────────────────────────────────── */

export function EnhancedCharacterHeader({
  characterName,
  characterTitle,
  className: cssClassName,
  level,
  tier,
  readOnly,
  isSaving,
  lastSaved,
  campaignSection,
  settingsSection,
  undoControls,
}: EnhancedHeaderProps) {
  return (
    <div
      className={cn(
        `character-header tier-accent-${tier} animate-fade-up space-y-4`,
        cssClassName
      )}
    >
      {/* Radial gradient background driven by tier */}
      <div className="character-header-bg" />

      {/* Top bar: Back + Save + Campaign */}
      <div className="relative flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild className="h-8 gap-1.5 px-2">
          <Link to="/character">
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Characters</span>
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          {campaignSection}
          {settingsSection}
          {!readOnly && undoControls}
          {readOnly ? (
            <Badge variant="outline" className="text-muted-foreground text-xs">
              Read-only
            </Badge>
          ) : (
            <SaveIndicator isSaving={isSaving} lastSaved={lastSaved} />
          )}
        </div>
      </div>

      {/* Character identity section */}
      <div className="relative flex items-center gap-3 sm:gap-5">
        <LevelBadge level={level} tier={tier} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl lg:text-3xl">
              {characterName || 'Untitled Character'}
            </h1>
            {characterTitle && (
              <Badge
                variant="outline"
                className="border-hope/40 bg-hope-muted text-hope-foreground shrink-0 gap-1 text-xs"
              >
                <Sparkles className="size-3" />
                {characterTitle}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1 flex items-center gap-2 text-xs sm:text-sm">
            <span
              className="ring-offset-background inline-block size-2 rounded-full ring-2 ring-offset-1"
              style={{
                background: `var(--tier-${tier})`,
              }}
            />
            <span className="font-medium">
              {tierLabels[tier] ?? 'Adventurer'}
            </span>
            <span className="text-muted-foreground/50">·</span>
            <span>Level {level}</span>
          </p>
        </div>
      </div>

      {/* Dagger divider */}
      <div className="dagger-divider" />
    </div>
  );
}
