import { HeritageReadPanel } from '@/components/stats/stats-heritage-studio';
import type { DomainCard } from '@/lib/schemas/domains';
import type { DomainCardLite } from '@/lib/schemas/loadout';
import { cn } from '@/lib/utils';
import { formatActivationCost, getCardCosts } from '@/lib/utils/card-costs';

export function domainCardToReadProps(card: DomainCard | DomainCardLite) {
  const costs = getCardCosts(card);
  const stats = [
    {
      label: 'Recall',
      value: costs.recallCost === 0 ? 'Free' : String(costs.recallCost),
    },
    ...costs.activationCosts.map(cost => ({
      label: cost.type === 'Hope' ? 'Hope (use)' : 'Stress (use)',
      value: formatActivationCost(cost),
    })),
  ];

  return {
    hero: card.name,
    subtitle: `${card.domain} · Level ${card.level} · ${card.type}`,
    badges: card.tags?.length ? card.tags : [card.type, card.domain],
    stats,
    blurb: card.description,
  };
}

export function DomainCardReadDetail({
  card,
  className,
  variant = 'full',
}: {
  card: DomainCardLite;
  className?: string;
  /** `body` — description only (row already shows name, meta, costs). */
  variant?: 'full' | 'body';
}) {
  if (variant === 'body') {
    return (
      <div
        className={cn(
          'domain-card-read-detail domain-card-read-body',
          className
        )}
      >
        {card.description ? (
          <p className="stats-heritage-blurb">{card.description}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn('domain-card-read-detail', className)}>
      <HeritageReadPanel {...domainCardToReadProps(card)} />
    </div>
  );
}
