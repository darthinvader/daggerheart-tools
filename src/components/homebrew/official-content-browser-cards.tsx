/**
 * Official content browser — list cards.
 *
 * Homebrew card idiom: left tone stripe + tone icon square from the canonical
 * CONTENT_TYPE_CONFIG, MetaBadge compact badges, and a compact stat preview
 * box. Click opens the view dialog; the split action opens the editor.
 */
import {
  AlertTriangle,
  Heart,
  Layers,
  Sparkles,
  Split,
  Target,
  Zap,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import { Button } from '@/components/ui/button';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { DomainCard } from '@/lib/schemas/domains';
import type { Environment } from '@/lib/schemas/environments';
import { cn } from '@/lib/utils';
import { getCardCosts } from '@/lib/utils/card-costs';

import { formatThresholds, levelColors } from './content-detail-views';
import {
  CONTENT_TYPE_CONFIG,
  roleColors,
  tierColors,
} from './homebrew-list-config';
import type { OfficialItem } from './use-official-content-filter';

const CARD_SHELL_CLASS =
  'group border-border/60 bg-card relative flex cursor-pointer overflow-hidden rounded-lg border transition-colors hover:bg-muted/20';
const STAT_BOX_CLASS =
  'bg-muted/40 text-muted-foreground mt-1.5 grid grid-cols-2 gap-1 rounded border p-1.5 text-[11px]';

function ForkButton({ onFork }: { onFork: () => void }) {
  return (
    <Button
      size="icon"
      variant="ghost"
      className="size-6"
      onClick={e => {
        e.stopPropagation();
        onFork();
      }}
      title="Split"
      aria-label="Split"
    >
      <Split className="size-3.5" aria-hidden />
    </Button>
  );
}

interface CardProps {
  item: OfficialItem;
  onView: () => void;
  onFork: () => void;
}

interface OfficialCardShellProps extends CardProps {
  badges?: ReactNode;
  children?: ReactNode;
}

function OfficialCardShell({
  item,
  onView,
  onFork,
  badges,
  children,
}: OfficialCardShellProps) {
  const config = CONTENT_TYPE_CONFIG[item.type];
  const TypeIcon = config.icon;

  return (
    <div className={CARD_SHELL_CLASS} onClick={onView}>
      <div className={cn('w-1 shrink-0', config.stripe)} aria-hidden />
      <div className="min-w-0 flex-1 p-2.5">
        <div className="flex items-start gap-2">
          <div
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-md',
              config.iconSquare
            )}
          >
            <TypeIcon className="size-3.5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm leading-tight font-medium">
              {item.name}
            </p>
            {badges ? (
              <div className="mt-1 flex flex-wrap gap-1">{badges}</div>
            ) : null}
          </div>
          <ForkButton onFork={onFork} />
        </div>
        {children}
      </div>
    </div>
  );
}

function AdversaryCard({ item, onView, onFork }: CardProps) {
  const adv = item.rawData as Adversary;

  return (
    <OfficialCardShell
      item={item}
      onView={onView}
      onFork={onFork}
      badges={
        <>
          <MetaBadge
            compact
            variant="outline"
            className={cn('tabular-nums', tierColors[String(adv.tier)] ?? '')}
          >
            T{adv.tier}
          </MetaBadge>
          <MetaBadge
            compact
            variant="outline"
            className={roleColors[adv.role] ?? ''}
          >
            {adv.role}
          </MetaBadge>
        </>
      }
    >
      <div className={STAT_BOX_CLASS}>
        <div>
          <Target className="mr-1 inline size-3" aria-hidden />
          <span className="tabular-nums">{adv.difficulty}</span>
        </div>
        <div>
          <Layers className="mr-1 inline size-3" aria-hidden />
          <span className="tabular-nums">
            {formatThresholds(adv.thresholds)}
          </span>
        </div>
        <div>
          <Heart className="mr-1 inline size-3" aria-hidden />
          <span className="tabular-nums">{adv.hp}</span> HP
        </div>
        <div>
          <AlertTriangle className="mr-1 inline size-3" aria-hidden />
          <span className="tabular-nums">{adv.stress}</span> Stress
        </div>
      </div>
    </OfficialCardShell>
  );
}

function EnvironmentCard({ item, onView, onFork }: CardProps) {
  const env = item.rawData as Environment;

  return (
    <OfficialCardShell
      item={item}
      onView={onView}
      onFork={onFork}
      badges={
        <>
          <MetaBadge
            compact
            variant="outline"
            className={cn('tabular-nums', tierColors[String(env.tier)] ?? '')}
          >
            T{env.tier}
          </MetaBadge>
          <MetaBadge compact variant="outline">
            {env.type}
          </MetaBadge>
        </>
      }
    >
      <p className="text-muted-foreground mt-1.5 line-clamp-2 text-xs">
        {env.description}
      </p>
      <div className="text-muted-foreground mt-1.5 flex gap-3 text-[11px]">
        <span>
          <Target className="mr-1 inline size-3" aria-hidden />
          <span className="tabular-nums">{env.difficulty}</span>
        </span>
        <span>
          <Sparkles className="mr-1 inline size-3" aria-hidden />
          <span className="tabular-nums">{env.features.length}</span> features
        </span>
      </div>
    </OfficialCardShell>
  );
}

function DomainCardCard({ item, onView, onFork }: CardProps) {
  const card = item.rawData as DomainCard;
  const costs = getCardCosts(card);
  const hopeCosts = costs.activationCosts.filter(c => c.type === 'Hope');
  const stressCosts = costs.activationCosts.filter(c => c.type === 'Stress');

  return (
    <OfficialCardShell
      item={item}
      onView={onView}
      onFork={onFork}
      badges={
        <>
          <MetaBadge
            compact
            className={cn('tabular-nums', levelColors[card.level] ?? '')}
          >
            Lvl {card.level}
          </MetaBadge>
          <MetaBadge
            compact
            variant="outline"
            className="border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300"
          >
            {card.domain}
          </MetaBadge>
          <MetaBadge
            compact
            variant="outline"
            className="border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300"
          >
            {card.type}
          </MetaBadge>
        </>
      }
    >
      <p className="text-muted-foreground mt-1.5 line-clamp-3 text-xs">
        {card.description}
      </p>
      <div className="bg-muted/40 mt-1.5 flex flex-wrap items-center gap-2 rounded border p-1.5 text-[11px]">
        <div className="flex items-center gap-1">
          <Zap className="size-3 text-sky-600" aria-hidden />
          <span className="font-medium tabular-nums">
            {costs.recallCost} Recall
          </span>
        </div>
        {hopeCosts.length > 0 && (
          <div className="flex items-center gap-1">
            <Heart className="size-3 text-amber-600" aria-hidden />
            <span className="font-medium tabular-nums">
              {hopeCosts
                .map(c => (c.amount === 'any' ? 'X' : c.amount))
                .join('+')}{' '}
              Hope
            </span>
          </div>
        )}
        {stressCosts.length > 0 && (
          <div className="flex items-center gap-1">
            <AlertTriangle className="size-3 text-red-600" aria-hidden />
            <span className="font-medium tabular-nums">
              {stressCosts.reduce(
                (sum, c) => sum + (c.amount === 'any' ? 0 : c.amount),
                0
              )}{' '}
              Stress
            </span>
          </div>
        )}
      </div>
      {card.tags && card.tags.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {card.tags.slice(0, 3).map((tag, i) => (
            <MetaBadge key={i} compact variant="secondary">
              {tag}
            </MetaBadge>
          ))}
          {card.tags.length > 3 && (
            <MetaBadge compact variant="secondary" className="tabular-nums">
              +{card.tags.length - 3}
            </MetaBadge>
          )}
        </div>
      )}
    </OfficialCardShell>
  );
}

function ClassCard({ item, onView, onFork }: CardProps) {
  const cls = item.rawData as {
    name: string;
    description: string;
    domains?: string[];
    startingHitPoints?: number;
    startingEvasion?: number;
    subclasses?: unknown[];
  };

  return (
    <OfficialCardShell
      item={item}
      onView={onView}
      onFork={onFork}
      badges={
        cls.domains ? (
          <>
            {cls.domains.slice(0, 2).map(d => (
              <MetaBadge key={d} compact variant="outline">
                {d}
              </MetaBadge>
            ))}
          </>
        ) : undefined
      }
    >
      <p className="text-muted-foreground mt-1.5 line-clamp-2 text-xs">
        {cls.description}
      </p>
      <div className="bg-muted/40 text-muted-foreground mt-1.5 grid grid-cols-3 gap-1 rounded border p-1.5 text-[11px]">
        <div>
          <span className="font-semibold tabular-nums">
            {cls.startingHitPoints ?? '?'}
          </span>{' '}
          HP
        </div>
        <div>
          <span className="font-semibold tabular-nums">
            {cls.startingEvasion ?? '?'}
          </span>{' '}
          Eva
        </div>
        <div>
          <span className="font-semibold tabular-nums">
            {cls.subclasses?.length ?? 0}
          </span>{' '}
          Sub
        </div>
      </div>
    </OfficialCardShell>
  );
}

function GenericCard({ item, onView, onFork }: CardProps) {
  return (
    <OfficialCardShell
      item={item}
      onView={onView}
      onFork={onFork}
      badges={
        <>
          {item.tier && (
            <MetaBadge
              compact
              variant="outline"
              className={cn(
                'tabular-nums',
                tierColors[String(item.tier)] ?? ''
              )}
            >
              T{item.tier}
            </MetaBadge>
          )}
          {item.level != null && (
            <MetaBadge
              compact
              className={cn('tabular-nums', levelColors[item.level] ?? '')}
            >
              Lvl {item.level}
            </MetaBadge>
          )}
          {item.domain && (
            <MetaBadge compact variant="outline">
              {item.domain}
            </MetaBadge>
          )}
          {item.category && (
            <MetaBadge compact variant="outline">
              {item.category}
            </MetaBadge>
          )}
        </>
      }
    >
      {item.description && (
        <p className="text-muted-foreground mt-1.5 line-clamp-2 text-xs">
          {item.description}
        </p>
      )}
    </OfficialCardShell>
  );
}

export function OfficialItemCard({ item, onView, onFork }: CardProps) {
  switch (item.type) {
    case 'adversary':
      return <AdversaryCard item={item} onView={onView} onFork={onFork} />;
    case 'environment':
      return <EnvironmentCard item={item} onView={onView} onFork={onFork} />;
    case 'domain_card':
      return <DomainCardCard item={item} onView={onView} onFork={onFork} />;
    case 'class':
      return <ClassCard item={item} onView={onView} onFork={onFork} />;
    default:
      return <GenericCard item={item} onView={onView} onFork={onFork} />;
  }
}
