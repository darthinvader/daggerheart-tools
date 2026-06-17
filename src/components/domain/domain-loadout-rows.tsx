import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Package,
  Trash2,
  Zap,
} from 'lucide-react';
import { createElement, useCallback, useState } from 'react';

import { DomainCardReadDetail } from '@/components/domain/domain-card-read-detail';
import { CardCostBadges } from '@/components/loadout-selector/card-cost-badges';
import type { MoveLocation } from '@/components/loadout-selector/loadout-card-operations';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DOMAIN_COLORS,
  type DomainCardLite,
  getDomainIcon,
  type LoadoutRules,
} from '@/lib/schemas/loadout';
import { cn } from '@/lib/utils';
import { getCardCosts } from '@/lib/utils/card-costs';

export type DomainLoadoutManageHandlers = {
  onMoveCard?: (from: MoveLocation, to: MoveLocation) => void;
  onMoveToVault?: (cardName: string) => void;
  onMoveToActive?: (cardName: string) => void;
  onRemoveActive?: (cardName: string) => void;
  onRemoveVault?: (cardName: string) => void;
};

function domainCardMeta(card: DomainCardLite): string {
  return `${card.domain} · L${card.level} · ${card.type}`;
}

export function DomainLoadoutSlotBadge({
  location,
}: {
  location: 'active' | 'vault';
}) {
  const Icon = location === 'active' ? Zap : Package;
  const label = location === 'active' ? 'In active loadout' : 'In vault';

  return (
    <Badge
      variant="outline"
      className={cn(
        'domain-loadout-slot-badge font-mono',
        location === 'active'
          ? 'border-rose-500/50 text-rose-600 dark:text-rose-400'
          : 'border-violet-500/50 text-violet-600 dark:text-violet-400'
      )}
      aria-label={label}
      title={label}
    >
      <Icon className="size-3 shrink-0" aria-hidden />
      {location === 'active' ? 'Active' : 'Vault'}
    </Badge>
  );
}

function DomainCardActionBar({
  card,
  location,
  index,
  total,
  activeCount,
  rules,
  handlers,
  onMoveWithin,
}: {
  card: DomainCardLite;
  location: 'active' | 'vault';
  index: number;
  total: number;
  activeCount: number;
  rules: LoadoutRules;
  handlers: DomainLoadoutManageHandlers;
  onMoveWithin: (toIndex: number) => void;
}) {
  return (
    <div className="domain-loadout-row-actions" data-heritage-interactive>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7"
        disabled={index === 0}
        aria-label={`Move ${card.name} up`}
        onClick={() => onMoveWithin(index - 1)}
      >
        <ArrowUp className="size-3.5" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7"
        disabled={index >= total - 1}
        aria-label={`Move ${card.name} down`}
        onClick={() => onMoveWithin(index + 1)}
      >
        <ArrowDown className="size-3.5" />
      </Button>
      {location === 'active' ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => handlers.onMoveToVault?.(card.name)}
        >
          <Package className="size-3" aria-hidden />
          Vault
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          disabled={activeCount >= rules.maxActiveCards}
          onClick={() => handlers.onMoveToActive?.(card.name)}
        >
          <Zap className="size-3" aria-hidden />
          Active
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="text-destructive size-7"
        aria-label={`Remove ${card.name}`}
        onClick={() =>
          location === 'active'
            ? handlers.onRemoveActive?.(card.name)
            : handlers.onRemoveVault?.(card.name)
        }
      >
        <Trash2 className="size-3.5" />
      </Button>
    </div>
  );
}

function DomainCompactCardRow({
  card,
  expanded,
  onToggle,
  className,
}: {
  card: DomainCardLite;
  expanded?: boolean;
  onToggle?: () => void;
  className?: string;
}) {
  const toneClass = DOMAIN_COLORS[card.domain];
  const costs = getCardCosts(card);

  const body = (
    <>
      <span className={cn('domain-loadout-row-icon', toneClass)} aria-hidden>
        {createElement(getDomainIcon(card.domain), { className: 'size-3.5' })}
      </span>
      <span className="domain-loadout-row-copy">
        <span className="domain-loadout-row-name">{card.name}</span>
        <span className="domain-loadout-row-meta">{domainCardMeta(card)}</span>
      </span>
      <span className="domain-loadout-row-costs">
        <CardCostBadges costs={costs} compact />
      </span>
      {onToggle ? (
        <ChevronDown
          className={cn(
            'domain-loadout-row-chevron size-4 shrink-0',
            expanded && 'domain-loadout-row-chevron-open'
          )}
          aria-hidden
        />
      ) : null}
    </>
  );

  if (!onToggle) {
    return (
      <div
        className={cn(
          'domain-loadout-row domain-loadout-row-static',
          className
        )}
      >
        {body}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={cn(
        'domain-loadout-row',
        expanded && 'domain-loadout-row-open',
        className
      )}
      aria-expanded={expanded}
      data-heritage-interactive
      onClick={onToggle}
    >
      {body}
    </button>
  );
}

function DomainExpandableCard({
  card,
  location,
  index,
  total,
  activeCount,
  rules,
  handlers,
  expanded,
  onToggle,
}: {
  card: DomainCardLite;
  location: 'active' | 'vault';
  index: number;
  total: number;
  activeCount: number;
  rules: LoadoutRules;
  handlers: DomainLoadoutManageHandlers;
  expanded: boolean;
  onToggle: () => void;
}) {
  const moveWithin = (toIndex: number) => {
    handlers.onMoveCard?.({ location, index }, { location, index: toIndex });
  };

  return (
    <article
      className={cn(
        'domain-loadout-card',
        expanded && 'domain-loadout-card-open'
      )}
    >
      <DomainCompactCardRow
        card={card}
        expanded={expanded}
        onToggle={onToggle}
      />
      {expanded ? (
        <div className="domain-loadout-card-body" data-heritage-interactive>
          <DomainCardReadDetail card={card} variant="body" />
          {handlers.onMoveCard ? (
            <DomainCardActionBar
              card={card}
              location={location}
              index={index}
              total={total}
              activeCount={activeCount}
              rules={rules}
              handlers={handlers}
              onMoveWithin={moveWithin}
            />
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export function DomainLoadoutCardList({
  cards,
  location,
  rules,
  handlers,
  activeCount,
  emptyMessage,
}: {
  cards: DomainCardLite[];
  location: 'active' | 'vault';
  rules: LoadoutRules;
  handlers: DomainLoadoutManageHandlers;
  activeCount: number;
  emptyMessage: string;
}) {
  const [expandedNames, setExpandedNames] = useState<Set<string>>(
    () => new Set()
  );

  const toggleExpanded = useCallback((cardName: string) => {
    setExpandedNames(prev => {
      const next = new Set(prev);
      if (next.has(cardName)) next.delete(cardName);
      else next.add(cardName);
      return next;
    });
  }, []);

  if (cards.length === 0) {
    return <p className="stats-heritage-empty">{emptyMessage}</p>;
  }

  return (
    <div className="domain-loadout-list">
      {cards.map((card, index) => (
        <DomainExpandableCard
          key={card.name}
          card={card}
          location={location}
          index={index}
          total={cards.length}
          activeCount={activeCount}
          rules={rules}
          handlers={handlers}
          expanded={expandedNames.has(card.name)}
          onToggle={() => toggleExpanded(card.name)}
        />
      ))}
    </div>
  );
}
