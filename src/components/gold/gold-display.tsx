import { Minus, Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { useSheetContentVariant } from '@/components/character-sheet/character-sheet-content-context';
import { EditableSection } from '@/components/shared/editable-section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  getActiveGoldDenoms,
  GOLD_DENOM_META,
  type GoldDenomination,
} from '@/features/gold/gold-denominations';
import {
  formatWealthHeroDisplay,
  resolveGoldDisplayPrefs,
} from '@/features/shop/gold-math';
import {
  resolveDisplayMode,
  type SheetDisplayModeProps,
  showsHeaderEditButton,
  showsInlineEditButton,
} from '@/lib/character-sheet/section-mode';
import { Coins, HandMetal, Package, Trophy } from '@/lib/icons';
import type { Gold } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

import { GoldVaultEditor } from './gold-studio-parts';

interface GoldDisplayProps extends SheetDisplayModeProps {
  gold: Gold;
  onChange?: (gold: Gold) => void;
  className?: string;
  readOnly?: boolean;
  /** @deprecated use `compact` */
  compactMode?: boolean;
  /** Compact badge row — for stats/status strips */
  compact?: boolean;
  /** Hide card header when parent section supplies the title */
  hideHeader?: boolean;
  /** Campaign-level override to show coins denomination */
  campaignShowCoins?: boolean;
}

function GoldCompactDisplay({ gold }: { gold: Gold }) {
  return (
    <div className="flex items-center gap-3">
      <Coins className="size-6" />
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className="gap-1 border-amber-500/30 bg-amber-500/10"
        >
          <Trophy className="size-3" /> {gold.chests}{' '}
          {gold.chests === 1 ? 'Chest' : 'Chests'}
        </Badge>
        <Badge
          variant="outline"
          className="gap-1 border-yellow-500/30 bg-yellow-500/10"
        >
          <Package className="size-3" /> {gold.bags}{' '}
          {gold.bags === 1 ? 'Bag' : 'Bags'}
        </Badge>
        <Badge
          variant="outline"
          className="gap-1 border-orange-500/30 bg-orange-500/10"
        >
          <HandMetal className="size-3" /> {gold.handfuls}{' '}
          {gold.handfuls === 1 ? 'Handful' : 'Handfuls'}
        </Badge>
        {gold.showCoins && (
          <Badge
            variant="outline"
            className="gap-1 border-stone-500/30 bg-stone-500/10"
          >
            <Coins className="size-3" /> {gold.coins ?? 0}{' '}
            {(gold.coins ?? 0) === 1 ? 'Coin' : 'Coins'}
          </Badge>
        )}
      </div>
    </div>
  );
}

function GoldDenominationQuickAdjust({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="mt-2 flex items-center justify-center gap-1">
      <Button
        variant="outline"
        size="icon"
        className="size-6"
        onClick={() => onChange(Math.max(0, value - 1))}
        disabled={value <= 0}
        aria-label={`Remove one ${label}`}
      >
        <Minus className="size-2.5" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="size-6"
        onClick={() => onChange(value + 1)}
        aria-label={`Add one ${label}`}
      >
        <Plus className="size-2.5" />
      </Button>
    </div>
  );
}

const GOLD_DENOM_SURFACE: Record<
  string,
  { border: string; text: string; hint: string }
> = {
  coin: {
    border: 'border-stone-500/30 bg-stone-500/10',
    text: 'text-stone-600 dark:text-stone-400',
    hint: '1/10 handful',
  },
  handful: {
    border: 'border-orange-500/30 bg-orange-500/10',
    text: 'text-orange-600 dark:text-orange-400',
    hint: '≈ 10 coins each',
  },
  bag: {
    border: 'border-yellow-500/30 bg-yellow-500/10',
    text: 'text-yellow-600 dark:text-yellow-400',
    hint: '≈ 10 handfuls',
  },
  chest: {
    border: 'border-amber-500/30 bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    hint: '≈ 10 bags',
  },
};

function goldDenomValue(gold: Gold, key: GoldDenomination): number {
  return key === 'coins' ? (gold.coins ?? 0) : gold[key];
}

function GoldDetailedDisplay({
  gold,
  showCoinsOverride,
  onDenominationChange,
}: {
  gold: Gold;
  showCoinsOverride?: boolean;
  onDenominationChange?: (key: GoldDenomination, value: number) => void;
}) {
  const prefs = useMemo(
    () => resolveGoldDisplayPrefs(gold, showCoinsOverride),
    [gold, showCoinsOverride]
  );
  const showCoins = prefs.showCoins ?? false;
  const denoms = useMemo(() => getActiveGoldDenoms(showCoins), [showCoins]);
  const hero = useMemo(
    () => formatWealthHeroDisplay(gold, prefs),
    [gold, prefs]
  );
  const isSheetFlat = useSheetContentVariant() === 'flat';

  return (
    <div className="space-y-4">
      <div
        className={cn(
          'grid gap-4',
          showCoins ? 'grid-cols-4' : 'grid-cols-3',
          isSheetFlat && 'sheet-gold-grid'
        )}
      >
        {denoms.map(key => {
          const meta = GOLD_DENOM_META[key];
          const surface = GOLD_DENOM_SURFACE[meta.tone];
          const Icon = meta.Icon;
          const value = goldDenomValue(gold, key);

          return (
            <div
              key={key}
              className={cn(
                'rounded-lg border p-4 text-center',
                surface.border
              )}
            >
              <Icon className="mx-auto size-8" />
              <p className={cn('text-2xl font-bold', surface.text)}>{value}</p>
              <p className="text-muted-foreground text-xs tracking-wide uppercase">
                {meta.label}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                {surface.hint}
              </p>
              {onDenominationChange ? (
                <GoldDenominationQuickAdjust
                  label={key}
                  value={value}
                  onChange={next => onDenominationChange(key, next)}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      <div
        className={cn(
          'rounded-lg border bg-gradient-to-r from-yellow-500/5 to-amber-500/5 p-3',
          isSheetFlat && 'sheet-gold-total'
        )}
      >
        <p className="text-muted-foreground text-center text-sm">
          Total wealth:{' '}
          <strong className="text-foreground">{hero.value}</strong> {hero.label}
        </p>
      </div>
    </div>
  );
}

export function GoldDisplay({
  gold,
  onChange,
  className,
  readOnly = false,
  compactMode = false,
  compact: compactProp,
  playMode = false,
  buildMode = false,
  hideHeader = false,
  campaignShowCoins,
}: GoldDisplayProps) {
  const compact = compactProp ?? compactMode;
  const mode = resolveDisplayMode({ playMode, buildMode });
  const [isEditing, setIsEditing] = useState(false);
  const [draftGold, setDraftGold] = useState<Gold>(gold);

  const handleEditToggle = useCallback(() => {
    if (!isEditing) {
      setDraftGold(gold);
    }
    setIsEditing(prev => !prev);
  }, [isEditing, gold]);

  const handleSave = useCallback(() => {
    onChange?.(draftGold);
  }, [draftGold, onChange]);

  const handleCancel = useCallback(() => {
    setDraftGold(gold);
  }, [gold]);

  const handleDenominationChange = useCallback(
    (key: GoldDenomination, value: number) => {
      onChange?.({ ...gold, [key]: value });
    },
    [gold, onChange]
  );

  const editCtx = {
    playMode,
    buildMode,
    readOnly,
    hideHeader,
    compact,
    canChange: Boolean(onChange),
  };
  const inlineAdjust = !readOnly && onChange && (mode === 'play' || hideHeader);

  return (
    <EditableSection
      title="Gold"
      icon={Coins}
      isEditing={isEditing}
      onEditToggle={handleEditToggle}
      onSave={handleSave}
      onCancel={handleCancel}
      showEditButton={showsHeaderEditButton(editCtx)}
      showInlineEdit={showsInlineEditButton(editCtx)}
      editButtonLabel="Manage gold"
      hideHeader={hideHeader}
      modalSize="md"
      className={cn(className)}
      editTitle="Manage Gold"
      editDescription="Track your character's gold in handfuls, bags, and chests."
      editContent={
        <GoldVaultEditor
          gold={draftGold}
          onChange={setDraftGold}
          campaignShowCoins={campaignShowCoins}
        />
      }
    >
      {compact ? (
        <GoldCompactDisplay gold={gold} />
      ) : (
        <GoldDetailedDisplay
          gold={gold}
          showCoinsOverride={campaignShowCoins}
          onDenominationChange={
            inlineAdjust ? handleDenominationChange : undefined
          }
        />
      )}
    </EditableSection>
  );
}
