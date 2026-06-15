import { Coins } from 'lucide-react';

import { CombatInlineStepper } from '@/components/character-sheet/sections/combat-panel-ui';
import type { RestStudioLayout } from '@/components/rest/rest-studio-context';
import {
  GOLD_DENOM_META,
  type GoldDenomination,
} from '@/features/gold/gold-denominations';
import { useGoldStudioCore } from '@/features/gold/use-gold-studio-core';
import { Coins as CoinsIcon } from '@/lib/icons';
import type { Gold } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

function VaultSegmentRail({
  value,
  max,
  tone,
  onChange,
  compact,
}: {
  value: number;
  max: number;
  tone: string;
  onChange: (next: number) => void;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'gold-vault-segments',
        compact && 'gold-vault-segments-compact'
      )}
      role="group"
      aria-label="Quick set amount"
    >
      {Array.from({ length: max }, (_, index) => {
        const slot = index + 1;
        const filled = slot <= value;
        return (
          <button
            key={slot}
            type="button"
            className={cn(
              'gold-vault-segment',
              `gold-vault-segment-${tone}`,
              filled && 'gold-vault-segment-on'
            )}
            aria-label={`Set to ${slot}`}
            aria-pressed={filled}
            onClick={() => onChange(slot === value ? slot - 1 : slot)}
          />
        );
      })}
    </div>
  );
}

function VaultDrawer({
  denomKey,
  value,
  onChange,
  compact,
  sliver,
}: {
  denomKey: GoldDenomination;
  value: number;
  onChange: (next: number) => void;
  compact?: boolean;
  sliver?: boolean;
}) {
  const meta = GOLD_DENOM_META[denomKey];
  const Icon = meta.Icon;

  return (
    <article
      className={cn(
        'gold-vault-drawer',
        `gold-vault-drawer-${meta.tone}`,
        compact && 'gold-vault-drawer-compact',
        sliver && 'gold-vault-drawer-sliver'
      )}
    >
      <div className="gold-vault-drawer-head">
        <span
          className={cn(
            'gold-vault-drawer-icon',
            `gold-vault-icon-${meta.tone}`
          )}
        >
          <Icon aria-hidden />
        </span>
        <div className="gold-vault-drawer-copy">
          <span className="gold-vault-drawer-label">{meta.label}</span>
          <span className="gold-vault-drawer-factor">{meta.factor}</span>
        </div>
        <span className="gold-vault-drawer-value">{value}</span>
      </div>

      {!sliver ? (
        <VaultSegmentRail
          value={value}
          max={meta.max}
          tone={meta.tone}
          onChange={onChange}
          compact={compact}
        />
      ) : null}

      <CombatInlineStepper
        value={value}
        min={0}
        max={meta.max}
        onChange={onChange}
        compact={compact || sliver}
        className="gold-vault-drawer-stepper"
      />
    </article>
  );
}

export function GoldVault({
  studio,
}: {
  studio: ReturnType<typeof useGoldStudioCore>;
}) {
  const {
    activeDenoms,
    compact,
    sliver,
    layoutTier,
    hero,
    displayDenom,
    displayOptions,
    showCoins,
    toggleCoins,
    setDisplayDenomination,
    setDenomValue,
    getDenomValue,
  } = studio;

  return (
    <div
      className={cn(
        'gold-vault',
        compact && 'gold-vault-compact',
        sliver && 'gold-vault-sliver'
      )}
      data-gold-tier={layoutTier}
    >
      <section className="gold-vault-hero" aria-label="Total wealth">
        <div className="gold-vault-hero-top">
          <div className="gold-vault-hero-title">
            <Coins className="gold-vault-hero-mark" aria-hidden />
            <span className="gold-vault-hero-kicker">Treasury</span>
          </div>
          <button
            type="button"
            className={cn(
              'gold-vault-coins-toggle',
              showCoins && 'gold-vault-coins-toggle-on'
            )}
            aria-pressed={showCoins}
            aria-label={showCoins ? 'Hide coin denomination' : 'Track coins'}
            title={
              showCoins
                ? 'Hide coins (1/10 handful)'
                : 'Track coins (1/10 handful)'
            }
            onClick={toggleCoins}
          >
            <CoinsIcon className="size-3" aria-hidden />
            <span>Coins</span>
          </button>
        </div>
        <p className="gold-vault-hero-amount">{hero.value}</p>
        <p className="gold-vault-hero-sub">
          ≈ {hero.handfulSummary} · {hero.label.toLowerCase()}
        </p>
        <div
          className="gold-vault-hero-rail"
          role="tablist"
          aria-label="Display as"
        >
          {displayOptions.map(denom => (
            <button
              key={denom}
              type="button"
              role="tab"
              aria-selected={displayDenom === denom}
              className={cn(
                'gold-vault-hero-pill',
                displayDenom === denom && 'gold-vault-hero-pill-active'
              )}
              onClick={() => setDisplayDenomination(denom)}
            >
              {GOLD_DENOM_META[denom].short}
            </button>
          ))}
        </div>
      </section>

      <div className="gold-vault-drawers">
        {activeDenoms.map(key => (
          <VaultDrawer
            key={key}
            denomKey={key}
            value={getDenomValue(key)}
            onChange={next => setDenomValue(key, next)}
            compact={compact}
            sliver={sliver}
          />
        ))}
      </div>
    </div>
  );
}

/** Standalone vault editor (onboarding modal, demos). */
export function GoldVaultEditor({
  gold,
  onChange,
  campaignShowCoins,
  layoutTier = 'standard',
}: {
  gold: Gold;
  onChange: (gold: Gold) => void;
  campaignShowCoins?: boolean;
  layoutTier?: RestStudioLayout;
}) {
  const studio = useGoldStudioCore({
    gold,
    onChange,
    campaignShowCoins,
    layoutTier,
  });
  return <GoldVault studio={studio} />;
}
