import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  RotateCw,
} from 'lucide-react';
import { Scroll } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CardCostBadges } from '@/components/loadout-selector/card-cost-badges';
import { DomainIcons } from '@/lib/icons';
import type { CardUsageMap, CardUsageState } from '@/lib/schemas/card-state';
import type { DomainCardLite, LoadoutSelection } from '@/lib/schemas/loadout';
import { DOMAIN_BG_COLORS } from '@/lib/schemas/loadout';
import { cn } from '@/lib/utils';
import { getCardCosts } from '@/lib/utils/card-costs';

interface QuickLoadoutInfoProps {
  selection: LoadoutSelection;
  className?: string;
  /** Hide vault cards — fight-ready active loadout only */
  activeOnly?: boolean;
  cardUsage?: CardUsageMap;
  onCardUsageChange?: (
    cardName: string,
    patch: Partial<CardUsageState>
  ) => void;
  /** One-action vault ↔ active swap at the table */
  onSwapToVault?: (cardName: string) => void;
  onSwapToActive?: (cardName: string) => void;
  canSwapToActive?: boolean;
}

interface CardMiniDisplayProps {
  card: DomainCardLite;
  location: 'active' | 'vault';
  cardUsage?: CardUsageMap;
  onCardUsageChange?: (
    cardName: string,
    patch: Partial<CardUsageState>
  ) => void;
  onSwap?: () => void;
  canSwapToActive?: boolean;
}

function CardMiniDisplay({
  card,
  location,
  cardUsage,
  onCardUsageChange,
  onSwap,
  canSwapToActive = true,
}: CardMiniDisplayProps) {
  const [expanded, setExpanded] = useState(false);
  const DomainIcon = DomainIcons[card.domain] ?? Scroll;
  const domainBg = DOMAIN_BG_COLORS[card.domain] ?? '';
  const costs = useMemo(() => getCardCosts(card), [card]);
  const hasDescription = Boolean(card.description?.trim());
  const usage = cardUsage?.[card.name];
  const tapped = usage?.tapped ?? false;

  const toggleExpanded = () => {
    if (hasDescription) {
      setExpanded(prev => !prev);
    }
  };

  return (
    <div
      className={cn(
        'quick-loadout-card-item relative',
        domainBg,
        hasDescription && 'cursor-pointer hover:opacity-90',
        tapped && 'rotate-2 opacity-70'
      )}
      onClick={toggleExpanded}
      role={hasDescription ? 'button' : undefined}
      tabIndex={hasDescription ? 0 : undefined}
      onKeyDown={event => {
        if (!hasDescription) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleExpanded();
        }
      }}
    >
      {tapped ? (
        <span
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-md bg-black/15 text-[9px] font-bold tracking-wider text-white/70 select-none"
          aria-hidden
        >
          EXHAUSTED
        </span>
      ) : null}
      <div className="quick-loadout-card-header">
        <button
          type="button"
          onClick={event => {
            event.stopPropagation();
            toggleExpanded();
          }}
          className="quick-loadout-card-name"
        >
          {card.description && (
            <span className="text-muted-foreground shrink-0">
              {expanded ? (
                <ChevronDown className="size-2.5 sm:size-3" />
              ) : (
                <ChevronRight className="size-2.5 sm:size-3" />
              )}
            </span>
          )}
          <DomainIcon size={12} className="shrink-0 sm:size-[14px]" />
          <span className="truncate">{card.name}</span>
        </button>
        <div
          className="flex shrink-0 items-center gap-0.5"
          onClick={event => event.stopPropagation()}
        >
          {onCardUsageChange ? (
            <button
              type="button"
              className={cn(
                'text-muted-foreground hover:text-foreground rounded p-0.5',
                tapped && 'text-amber-500'
              )}
              aria-pressed={tapped}
              title={tapped ? 'Ready card' : 'Exhaust card'}
              onClick={() => onCardUsageChange(card.name, { tapped: !tapped })}
            >
              <RotateCw className="size-3" />
            </button>
          ) : null}
          {onSwap ? (
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground rounded p-0.5 disabled:opacity-40"
              title={location === 'active' ? 'Swap to vault' : 'Swap to active'}
              disabled={location === 'vault' && !canSwapToActive}
              onClick={onSwap}
            >
              {location === 'active' ? (
                <ArrowDown className="size-3" />
              ) : (
                <ArrowUp className="size-3" />
              )}
            </button>
          ) : null}
          <div className="quick-loadout-card-costs">
            <CardCostBadges costs={costs} compact />
          </div>
        </div>
      </div>
      {card.description && expanded && (
        <p className="quick-loadout-card-description">{card.description}</p>
      )}
    </div>
  );
}

export function QuickLoadoutInfo({
  selection,
  className,
  activeOnly = false,
  cardUsage,
  onCardUsageChange,
  onSwapToVault,
  onSwapToActive,
  canSwapToActive,
}: QuickLoadoutInfoProps) {
  const activeCards = selection?.activeCards ?? [];
  const vaultCards = activeOnly ? [] : (selection?.vaultCards ?? []);
  const hasCards = activeCards.length > 0 || vaultCards.length > 0;
  const swapToActiveAllowed = canSwapToActive ?? activeCards.length < 5;

  if (!hasCards) {
    return (
      <div className={cn('quick-loadout-empty', className)}>
        <Scroll className="size-4" />
        <span className="text-muted-foreground text-sm">No domain cards</span>
      </div>
    );
  }

  return (
    <div
      className={cn('quick-loadout-card max-h-96 overflow-y-auto', className)}
    >
      {activeCards.length > 0 && (
        <div className="quick-loadout-section">
          <h4 className="quick-loadout-section-label">
            Active ({activeCards.length})
          </h4>
          <div className="quick-loadout-grid">
            {activeCards.map((card, i) => (
              <CardMiniDisplay
                key={`active-${i}`}
                card={card}
                location="active"
                cardUsage={cardUsage}
                onCardUsageChange={onCardUsageChange}
                onSwap={
                  onSwapToVault ? () => onSwapToVault(card.name) : undefined
                }
              />
            ))}
          </div>
        </div>
      )}

      {vaultCards.length > 0 && (
        <div className="quick-loadout-section">
          <h4 className="quick-loadout-section-label">
            Vault ({vaultCards.length})
          </h4>
          <div className="quick-loadout-grid">
            {vaultCards.map((card, i) => (
              <CardMiniDisplay
                key={`vault-${i}`}
                card={card}
                location="vault"
                cardUsage={cardUsage}
                onCardUsageChange={onCardUsageChange}
                onSwap={
                  onSwapToActive ? () => onSwapToActive(card.name) : undefined
                }
                canSwapToActive={swapToActiveAllowed}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
