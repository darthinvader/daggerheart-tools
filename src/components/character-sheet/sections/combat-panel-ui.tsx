import { Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { useCombatItemShelve } from './combat-item-collapse-context';

export type CombatTileTone =
  | 'hp'
  | 'armor'
  | 'stress'
  | 'hope'
  | 'evasion'
  | 'proficiency'
  | 'trait'
  | 'experience'
  | 'card'
  | 'slot'
  | 'action'
  | 'feature'
  | 'neutral';

interface CombatPanelProps {
  children: ReactNode;
  className?: string;
}

/** Root layout for every combat grid subsection — matches battle-scores rhythm. */
export function CombatPanel({ children, className }: CombatPanelProps) {
  return <div className={cn('combat-panel', className)}>{children}</div>;
}

interface CombatAxisProps {
  from: string;
  to?: string;
  className?: string;
}

export function CombatAxis({ from, to, className }: CombatAxisProps) {
  return (
    <div className={cn('combat-axis', className)}>
      <span className="combat-axis-from">{from}</span>
      {to ? (
        <>
          <span className="combat-axis-arrow" aria-hidden>
            →
          </span>
          <span className="combat-axis-to">{to}</span>
        </>
      ) : null}
    </div>
  );
}

interface CombatTileGridProps {
  children: ReactNode;
  columns?: 2 | 3;
  className?: string;
}

export function CombatTileGrid({
  children,
  columns = 2,
  className,
}: CombatTileGridProps) {
  return (
    <div
      className={cn(
        'combat-tile-grid',
        columns === 3 && 'combat-tile-grid-3',
        className
      )}
    >
      {children}
    </div>
  );
}

interface CombatTileProps {
  icon?: LucideIcon;
  value: ReactNode;
  label: string;
  tone?: CombatTileTone;
  active?: boolean;
  marked?: boolean;
  onClick?: () => void;
  onToggle?: () => void;
  className?: string;
  children?: ReactNode;
}

export function CombatTile({
  icon: Icon,
  value,
  label,
  tone = 'neutral',
  active = true,
  marked,
  onClick,
  onToggle,
  className,
  children,
}: CombatTileProps) {
  const interactive = Boolean(onClick);

  return (
    <div
      className={cn(
        'combat-tile',
        `combat-tile-${tone}`,
        !active && 'combat-tile-inactive',
        marked && 'combat-tile-marked',
        interactive && 'combat-tile-clickable',
        className
      )}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive
          ? event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
    >
      {onToggle ? (
        <button
          type="button"
          className="combat-tile-toggle"
          aria-pressed={active}
          onClick={event => {
            event.stopPropagation();
            onToggle();
          }}
        >
          <span className="combat-tile-toggle-dot" aria-hidden />
        </button>
      ) : null}
      {Icon ? <Icon className="combat-tile-icon" aria-hidden /> : null}
      <span className="combat-tile-value">{value}</span>
      <span className="combat-tile-label">{label}</span>
      {children}
    </div>
  );
}

interface CombatTrackProps {
  children: ReactNode;
  className?: string;
}

export function CombatTrack({ children, className }: CombatTrackProps) {
  return <div className={cn('combat-track', className)}>{children}</div>;
}

interface CombatChipProps {
  label: string;
  detail?: string;
  value?: string;
  tone?: CombatTileTone;
  active?: boolean;
  optional?: boolean;
  onClick?: () => void;
  className?: string;
  /** Persisted close key within the current combat panel */
  itemKey?: string;
}

export function CombatChip({
  label,
  detail,
  value,
  tone = 'neutral',
  active = true,
  optional,
  onClick,
  className,
  itemKey,
}: CombatChipProps) {
  const { shelved, shelf, enabled } = useCombatItemShelve(itemKey, label);
  const hasDetail = Boolean(detail?.trim());
  const closable = enabled && Boolean(itemKey);
  const interactive = Boolean(onClick);

  if (shelved && closable) {
    return null;
  }

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      className={cn(
        'combat-chip',
        `combat-chip-${tone}`,
        !active && 'combat-chip-inactive',
        optional && 'combat-chip-optional',
        interactive && 'combat-chip-clickable',
        closable && 'combat-chip-closable',
        className
      )}
      onClick={onClick}
      onKeyDown={
        interactive
          ? event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      aria-pressed={interactive ? active : undefined}
    >
      {closable ? (
        <button
          type="button"
          className="combat-chip-close-btn"
          aria-label={`Close ${label}`}
          onClick={event => {
            event.stopPropagation();
            shelf();
          }}
        >
          <Minus className="size-3 shrink-0" aria-hidden />
        </button>
      ) : null}
      {value ? <span className="combat-chip-value">{value}</span> : null}
      <span className="combat-chip-label">{label}</span>
      {hasDetail ? <span className="combat-chip-detail">{detail}</span> : null}
    </div>
  );
}

interface CombatEmptyProps {
  icon?: LucideIcon;
  title: string;
  hint?: string;
}

export function CombatEmpty({ icon: Icon, title, hint }: CombatEmptyProps) {
  return (
    <div className="combat-empty">
      {Icon ? <Icon className="combat-empty-icon" aria-hidden /> : null}
      <p className="combat-empty-title">{title}</p>
      {hint ? <p className="combat-empty-hint">{hint}</p> : null}
    </div>
  );
}

export type CombatFlowVariant = 'list' | 'single' | 'cards' | 'grid';

interface CombatFlowListProps {
  children: ReactNode;
  className?: string;
  /** grid = responsive auto-fill cards; list = legacy stack; single = one hero; cards = horizontal strip */
  variant?: CombatFlowVariant;
  itemCount?: number;
}

/** Content-aware lists that fill the measured grid cell. */
export function CombatFlowList({
  children,
  className,
  variant = 'list',
  itemCount,
}: CombatFlowListProps) {
  return (
    <div
      className={cn(
        'combat-flow-list',
        variant === 'single' && 'combat-flow-list-single',
        variant === 'cards' && 'combat-flow-list-cards',
        variant === 'grid' && 'combat-flow-list-grid',
        className
      )}
      data-flow-variant={variant}
      data-item-count={itemCount}
    >
      {children}
    </div>
  );
}

interface CombatFlowRowProps {
  badge?: string;
  name: string;
  meta?: string;
  description?: string;
  tone?: CombatTileTone;
  active?: boolean;
  locked?: boolean;
  tapped?: boolean;
  usesLabel?: string;
  onToggle?: () => void;
  onTap?: () => void;
  onUsesClick?: () => void;
  className?: string;
  /** Persisted close key within the current combat panel */
  itemKey?: string;
}

/** Readable combat row — name, meta, description; adapts via container + grid attrs. */
export function CombatFlowRow({
  badge,
  name,
  meta,
  description,
  tone = 'feature',
  active = true,
  locked = false,
  tapped = false,
  usesLabel,
  onToggle,
  onTap,
  onUsesClick,
  className,
  itemKey,
}: CombatFlowRowProps) {
  const { shelved, shelf, enabled } = useCombatItemShelve(itemKey, name);
  const hasDescription = Boolean(description?.trim());
  const hasMeta = Boolean(meta?.trim());
  const closable = enabled && Boolean(itemKey);
  const showUses = Boolean(usesLabel);
  const showTap = Boolean(onTap);
  const showToggle = Boolean(onToggle) && !locked;
  const showLock = locked;
  const showActions = showUses || showTap || showToggle || showLock;

  if (shelved && closable) {
    return null;
  }

  return (
    <article
      className={cn(
        'combat-flow-row',
        `combat-flow-row-${tone}`,
        !active && 'combat-flow-row-inactive',
        locked && 'combat-flow-row-locked',
        tapped && 'combat-flow-row-tapped',
        !showActions && 'combat-flow-row-no-actions',
        closable && 'combat-flow-row-closable',
        className
      )}
    >
      {closable ? (
        <button
          type="button"
          className="combat-flow-row-close-btn"
          aria-label={`Close ${name}`}
          onClick={event => {
            event.stopPropagation();
            shelf();
          }}
        >
          <Minus className="size-3 shrink-0" aria-hidden />
        </button>
      ) : null}
      {badge ? (
        <span className="combat-flow-row-badge" title={badge}>
          {badge}
        </span>
      ) : null}
      <div className="combat-flow-row-body">
        <div className="combat-flow-row-head">
          <span className="combat-flow-row-name" title={name}>
            {name}
          </span>
          {hasMeta ? (
            <span className="combat-flow-row-meta">{meta}</span>
          ) : null}
        </div>
        {hasDescription ? (
          <p className="combat-flow-row-desc">{description}</p>
        ) : null}
      </div>
      {showActions ? (
        <div className="combat-flow-row-actions">
          {usesLabel ? (
            <button
              type="button"
              className="combat-flow-row-uses"
              onClick={event => {
                event.stopPropagation();
                onUsesClick?.();
              }}
              disabled={!onUsesClick}
            >
              {usesLabel}
            </button>
          ) : null}
          {onTap ? (
            <button
              type="button"
              className="combat-flow-row-tap"
              aria-pressed={tapped}
              title={tapped ? 'Ready card' : 'Exhaust card'}
              onClick={event => {
                event.stopPropagation();
                onTap();
              }}
            />
          ) : null}
          {onToggle && !locked ? (
            <button
              type="button"
              className="combat-flow-row-toggle"
              aria-pressed={active}
              title={active ? 'Deactivate' : 'Activate'}
              onClick={event => {
                event.stopPropagation();
                onToggle();
              }}
            />
          ) : locked ? (
            <span className="combat-flow-row-lock" aria-label="Locked" />
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
