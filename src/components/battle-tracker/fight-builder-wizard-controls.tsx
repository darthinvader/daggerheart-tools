/**
 * Fight Builder Wizard — sidebar controls (party setup, difficulty,
 * battle points, role-cost reference).
 */
import {
  AlertTriangle,
  Calculator,
  Check,
  ChevronDown,
  HelpCircle,
  Minus,
  Plus,
  Target,
  Users,
} from 'lucide-react';

import { ROLE_POINT_COSTS } from '@/components/battle-tracker/adversary-card-shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { TIERS } from '@/lib/constants';
import type { Adversary } from '@/lib/schemas/adversaries';
import { cn } from '@/lib/utils';

import {
  DIFFICULTY_MODIFIERS,
  type DifficultyKey,
} from './fight-builder-wizard-helpers';

function DifficultySelector({
  value,
  onChange,
}: {
  value: DifficultyKey;
  onChange: (v: DifficultyKey) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-1">
      {Object.entries(DIFFICULTY_MODIFIERS).map(([key, val]) => (
        <Button
          key={key}
          size="sm"
          variant={value === key ? 'default' : 'ghost'}
          className={cn(
            'h-7 justify-between',
            value !== key && 'hover:bg-muted'
          )}
          onClick={() => onChange(key as DifficultyKey)}
        >
          <span>{val.label}</span>
          <span className={cn('text-xs', val.color)}>
            {val.modifier >= 0 ? '+' : ''}
            {val.modifier} pts
          </span>
        </Button>
      ))}
    </div>
  );
}

function TierSelector({
  value,
  onChange,
}: {
  value: '1' | '2' | '3' | '4';
  onChange: (v: '1' | '2' | '3' | '4') => void;
}) {
  return (
    <div className="flex gap-1">
      {TIERS.map(t => (
        <Button
          key={t}
          size="sm"
          variant={value === t ? 'default' : 'outline'}
          className="h-7 flex-1"
          onClick={() => onChange(t)}
        >
          {t}
        </Button>
      ))}
    </div>
  );
}

function CountControl({
  value,
  onChange,
  min = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button
        size="icon"
        variant="outline"
        className="size-7"
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className="size-3" />
      </Button>
      <Input
        type="number"
        value={value}
        onChange={e => onChange(Math.max(min, parseInt(e.target.value) || min))}
        className="h-7 w-12 text-center"
      />
      <Button
        size="icon"
        variant="outline"
        className="size-7"
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-3" />
      </Button>
    </div>
  );
}

interface BattlePointsDisplayProps {
  pcCount: number;
  baseBattlePoints: number;
  modifiedPoints: number;
  spentPoints: number;
  remainingPoints: number;
  difficulty: DifficultyKey;
  isBalanced: boolean;
  isOverBudget: boolean;
}

function BattlePointsCard({
  pcCount,
  baseBattlePoints,
  modifiedPoints,
  spentPoints,
  remainingPoints,
  difficulty,
  isBalanced,
  isOverBudget,
}: BattlePointsDisplayProps) {
  const diffMod = DIFFICULTY_MODIFIERS[difficulty];
  const spentPct =
    modifiedPoints > 0
      ? Math.min(100, Math.round((spentPoints / modifiedPoints) * 100))
      : 0;
  return (
    <Card
      className={cn(
        'border-2 transition-colors',
        isBalanced && 'border-emerald-400 bg-emerald-500/10',
        isOverBudget && 'border-red-400 bg-red-500/10',
        !isBalanced && !isOverBudget && 'border-amber-400 bg-amber-500/10'
      )}
    >
      <CardContent className="space-y-1.5 p-2.5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
              Remaining
            </p>
            <p
              className={cn(
                'font-mono text-2xl leading-none font-bold tabular-nums',
                remainingPoints > 0 && 'text-amber-500',
                remainingPoints < 0 && 'text-red-500',
                remainingPoints === 0 && 'text-emerald-500'
              )}
            >
              {remainingPoints}
            </p>
          </div>
          <p className="text-muted-foreground font-mono text-xs tabular-nums">
            {spentPoints} / {modifiedPoints} BP
          </p>
        </div>
        <div className="bg-background/60 h-1.5 w-full overflow-hidden rounded-full">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              isOverBudget
                ? 'bg-red-500'
                : isBalanced
                  ? 'bg-emerald-500'
                  : 'bg-amber-500'
            )}
            style={{ width: `${spentPct}%` }}
          />
        </div>
        <Separator />
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Base (3×{pcCount}+2)</span>
          <span className="font-mono">{baseBattlePoints}</span>
        </div>
        {diffMod.modifier !== 0 && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Difficulty</span>
            <span className={cn('font-mono', diffMod.color)}>
              {diffMod.modifier >= 0 ? '+' : ''}
              {diffMod.modifier}
            </span>
          </div>
        )}
        {isBalanced && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
            <Check className="size-3" />
            Balanced battle!
          </div>
        )}
        {isOverBudget && (
          <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
            <AlertTriangle className="size-3" />
            Over budget - very deadly!
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface WizardSidebarProps {
  pcCount: number;
  onPcCountChange: (value: number) => void;
  partyTier: Adversary['tier'];
  onPartyTierChange: (value: Adversary['tier']) => void;
  difficulty: DifficultyKey;
  onDifficultyChange: (value: DifficultyKey) => void;
  baseBattlePoints: number;
  modifiedPoints: number;
  spentPoints: number;
  remainingPoints: number;
  isBalanced: boolean;
  isOverBudget: boolean;
  /** Pixel width when rendered inside a resizable shell (defaults to 288). */
  width?: number;
}

export function WizardSidebar({
  pcCount,
  onPcCountChange,
  partyTier,
  onPartyTierChange,
  difficulty,
  onDifficultyChange,
  baseBattlePoints,
  modifiedPoints,
  spentPoints,
  remainingPoints,
  isBalanced,
  isOverBudget,
  width,
}: WizardSidebarProps) {
  return (
    <div
      className="bg-muted/30 shrink-0 overflow-y-auto border-r p-3"
      style={{ width: width ?? 288 }}
    >
      <div className="space-y-4">
        <div className="space-y-3">
          <Label className="text-muted-foreground flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
            <Users className="size-4 text-blue-500" />
            Party Setup
          </Label>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">PC Count</Label>
              <CountControl
                value={pcCount}
                onChange={onPcCountChange}
                min={1}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-muted-foreground text-xs">
                Party Tier
              </Label>
              <TierSelector value={partyTier} onChange={onPartyTierChange} />
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <Label className="text-muted-foreground flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
            <Target className="size-4 text-amber-500" />
            Difficulty
          </Label>
          <DifficultySelector
            value={difficulty}
            onChange={onDifficultyChange}
          />
        </div>

        <Separator />

        <div className="space-y-3">
          <Label className="text-muted-foreground flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
            <Calculator className="size-4 text-emerald-500" />
            Battle Points
          </Label>
          <BattlePointsCard
            pcCount={pcCount}
            baseBattlePoints={baseBattlePoints}
            modifiedPoints={modifiedPoints}
            spentPoints={spentPoints}
            remainingPoints={remainingPoints}
            difficulty={difficulty}
            isBalanced={isBalanced}
            isOverBudget={isOverBudget}
          />
        </div>

        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-between"
            >
              <span className="flex items-center gap-2">
                <HelpCircle className="size-4" />
                Role Costs
              </span>
              <ChevronDown className="size-4" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <div className="grid grid-cols-2 gap-1 text-xs">
              {Object.entries(ROLE_POINT_COSTS).map(([role, cost]) => (
                <div
                  key={role}
                  className="bg-muted flex justify-between rounded px-2 py-1"
                >
                  <span>{role}</span>
                  <span className="font-mono text-amber-500">{cost}pt</span>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
}
