import { Minus, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';

import { useSheetContentVariant } from '@/components/character-sheet/character-sheet-content-context';
import { EditableSection } from '@/components/shared/editable-section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  resolveDisplayMode,
  type SheetDisplayModeProps,
  showsHeaderEditButton,
  showsInlineEditButton,
} from '@/lib/character-sheet/section-mode';
import { Coins, HandMetal, Package, Trophy } from '@/lib/icons';
import type { Gold } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

import { GoldTracker } from './gold-tracker';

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

type GoldDenomination = 'coins' | 'handfuls' | 'bags' | 'chests';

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

function GoldDetailedDisplay({
  gold,
  showCoinsOverride,
  onDenominationChange,
}: {
  gold: Gold;
  showCoinsOverride?: boolean;
  onDenominationChange?: (key: GoldDenomination, value: number) => void;
}) {
  const totalInCoins =
    (gold.coins ?? 0) +
    gold.handfuls * 10 +
    gold.bags * 100 +
    gold.chests * 1000;

  const displayDenom = gold.displayDenomination ?? 'handfuls';
  const showCoins = showCoinsOverride ?? gold.showCoins ?? false;
  const isSheetFlat = useSheetContentVariant() === 'flat';

  const calculateTotal = (
    denomination: 'coins' | 'handfuls' | 'bags' | 'chests'
  ) => {
    switch (denomination) {
      case 'coins':
        return totalInCoins;
      case 'handfuls':
        return totalInCoins / 10;
      case 'bags':
        return totalInCoins / 100;
      case 'chests':
        return totalInCoins / 1000;
    }
  };

  const formatTotal = () => {
    const value = calculateTotal(displayDenom);
    const decimals =
      displayDenom === 'coins'
        ? 0
        : displayDenom === 'handfuls'
          ? 1
          : displayDenom === 'bags'
            ? 2
            : 3;
    return parseFloat(value.toFixed(decimals)).toString();
  };

  const denominationLabels = {
    coins: 'Coins',
    handfuls: 'Handfuls',
    bags: 'Bags',
    chests: 'Chests',
  };

  return (
    <div className="space-y-4">
      <div
        className={cn(
          'grid gap-4',
          showCoins ? 'grid-cols-4' : 'grid-cols-3',
          isSheetFlat && 'sheet-gold-grid'
        )}
      >
        {showCoins && (
          <div className="rounded-lg border border-stone-500/30 bg-stone-500/10 p-4 text-center">
            <Coins className="mx-auto size-8" />
            <p className="text-2xl font-bold text-stone-600 dark:text-stone-400">
              {gold.coins ?? 0}
            </p>
            <p className="text-muted-foreground text-xs tracking-wide uppercase">
              Coins
            </p>
            <p className="text-muted-foreground mt-1 text-xs">1/10 handful</p>
            {onDenominationChange ? (
              <GoldDenominationQuickAdjust
                label="coins"
                value={gold.coins ?? 0}
                onChange={value => onDenominationChange('coins', value)}
              />
            ) : null}
          </div>
        )}
        <div className="rounded-lg border border-orange-500/30 bg-orange-500/10 p-4 text-center">
          <HandMetal className="mx-auto size-8" />
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {gold.handfuls}
          </p>
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Handfuls
          </p>
          <p className="text-muted-foreground mt-1 text-xs">≈ 10 coins each</p>
          {onDenominationChange ? (
            <GoldDenominationQuickAdjust
              label="handfuls"
              value={gold.handfuls}
              onChange={value => onDenominationChange('handfuls', value)}
            />
          ) : null}
        </div>

        <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4 text-center">
          <Package className="mx-auto size-8" />
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {gold.bags}
          </p>
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Bags
          </p>
          <p className="text-muted-foreground mt-1 text-xs">≈ 10 handfuls</p>
          {onDenominationChange ? (
            <GoldDenominationQuickAdjust
              label="bags"
              value={gold.bags}
              onChange={value => onDenominationChange('bags', value)}
            />
          ) : null}
        </div>

        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-center">
          <Trophy className="mx-auto size-8" />
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {gold.chests}
          </p>
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Chests
          </p>
          <p className="text-muted-foreground mt-1 text-xs">≈ 10 bags</p>
          {onDenominationChange ? (
            <GoldDenominationQuickAdjust
              label="chests"
              value={gold.chests}
              onChange={value => onDenominationChange('chests', value)}
            />
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          'rounded-lg border bg-gradient-to-r from-yellow-500/5 to-amber-500/5 p-3',
          isSheetFlat && 'sheet-gold-total'
        )}
      >
        <p className="text-muted-foreground text-center text-sm">
          Total wealth:{' '}
          <strong className="text-foreground">{formatTotal()}</strong>{' '}
          {denominationLabels[displayDenom]}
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

  const handleChange = useCallback(
    (state: {
      coins: number;
      handfuls: number;
      bags: number;
      chests: number;
      showCoins: boolean;
      displayDenomination: 'coins' | 'handfuls' | 'bags' | 'chests';
    }) => {
      setDraftGold({
        handfuls: state.handfuls,
        bags: state.bags,
        chests: state.chests,
        coins: state.coins,
        showCoins: state.showCoins,
        displayDenomination: state.displayDenomination,
      });
    },
    []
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
        <GoldTracker
          initialCoins={draftGold.coins ?? 0}
          initialHandfuls={draftGold.handfuls}
          initialBags={draftGold.bags}
          initialChests={draftGold.chests}
          showCoinsInitially={draftGold.showCoins ?? false}
          displayDenomination={draftGold.displayDenomination ?? 'handfuls'}
          onChange={handleChange}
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
