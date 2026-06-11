import { type LucideIcon, Minus, Plus } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import {
  useCombatItemShelve,
  useCombatPanelListLayout,
} from './combat-item-collapse-context';
import type { CombatItemReorderProps } from './combat-item-order-context';
import {
  CombatItemMinimizeButton,
  CombatItemReorderRail,
  useCombatItemRowDrag,
  useCombatListDragging,
} from './combat-item-reorder-chrome';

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

interface CombatInlineStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  compact?: boolean;
  className?: string;
}

/** Compact +/- control — matches vital row steps and flow-row actions. */
export function CombatInlineStepper({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  compact = false,
  className,
}: CombatInlineStepperProps) {
  return (
    <div
      className={cn(
        'combat-inline-stepper',
        compact && 'combat-inline-stepper-compact',
        className
      )}
      onClick={e => e.stopPropagation()}
      onKeyDown={e => e.stopPropagation()}
    >
      <button
        type="button"
        className="combat-vital-row-step"
        disabled={value <= min}
        aria-label="Decrease"
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className="combat-vital-row-step-icon" aria-hidden />
      </button>
      <span className="combat-inline-stepper-value">{value}</span>
      <button
        type="button"
        className="combat-vital-row-step"
        disabled={value >= max}
        aria-label="Increase"
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus className="combat-vital-row-step-icon" aria-hidden />
      </button>
    </div>
  );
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

interface CombatTileProps extends CombatItemReorderProps {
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
  /** Persisted reorder key within the current combat panel */
  itemKey?: string;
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
  itemKey,
  reorderable,
  orderIndex,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onDragReorderFrom,
  dragItemKey,
}: CombatTileProps) {
  const interactive = Boolean(onClick);
  const rowDrag = useCombatItemRowDrag(
    reorderable,
    dragItemKey ?? itemKey,
    onDragReorderFrom
  );

  return (
    <div
      className={cn(
        'combat-tile',
        `combat-tile-${tone}`,
        !active && 'combat-tile-inactive',
        marked && 'combat-tile-marked',
        interactive && 'combat-tile-clickable',
        reorderable && 'combat-tile-has-rail',
        rowDrag.rowClassName,
        className
      )}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onDragOver={rowDrag.onDragOver}
      onDragLeave={rowDrag.onDragLeave}
      onDrop={rowDrag.onDrop}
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
      {reorderable ? (
        <CombatItemReorderRail
          title={itemKey ?? label}
          reorderable={reorderable}
          orderIndex={orderIndex}
          canMoveUp={canMoveUp}
          canMoveDown={canMoveDown}
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          dragItemKey={dragItemKey ?? itemKey}
          className="combat-tile-rail"
        />
      ) : null}
      <div className="combat-tile-body">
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

interface CombatChipProps extends CombatItemReorderProps {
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
  reorderable,
  orderIndex,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onDragReorderFrom,
  dragItemKey,
}: CombatChipProps) {
  const { shelved, shelf, enabled } = useCombatItemShelve(itemKey, label);
  const hasDetail = Boolean(detail?.trim());
  const closable = enabled && Boolean(itemKey);
  const interactive = Boolean(onClick);
  const rowDrag = useCombatItemRowDrag(
    reorderable,
    dragItemKey ?? itemKey,
    onDragReorderFrom
  );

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
        reorderable && 'combat-chip-has-rail',
        closable && 'combat-chip-closable',
        rowDrag.rowClassName,
        className
      )}
      onClick={onClick}
      onDragOver={rowDrag.onDragOver}
      onDragLeave={rowDrag.onDragLeave}
      onDrop={rowDrag.onDrop}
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
      {reorderable ? (
        <CombatItemReorderRail
          title={label}
          reorderable={reorderable}
          orderIndex={orderIndex}
          canMoveUp={canMoveUp}
          canMoveDown={canMoveDown}
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          dragItemKey={dragItemKey ?? itemKey}
          className="combat-chip-rail"
        />
      ) : null}
      {closable ? (
        <CombatItemMinimizeButton
          label={label}
          onClick={shelf}
          className="combat-chip-close-btn"
        />
      ) : null}
      <div className="combat-chip-main">
        <span className="combat-chip-label">{label}</span>
        {value ? <span className="combat-chip-value">{value}</span> : null}
        {hasDetail ? (
          <span className="combat-chip-detail">{detail}</span>
        ) : null}
      </div>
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
  variant = 'grid',
  itemCount,
}: CombatFlowListProps) {
  const isDragging = useCombatListDragging();
  const panelListLayout = useCombatPanelListLayout();
  const isForcedLayout =
    panelListLayout === 'row' || panelListLayout === 'column';
  const flowVariant = isForcedLayout ? panelListLayout : variant;

  return (
    <div
      className={cn(
        'combat-flow-list',
        !isForcedLayout && variant === 'single' && 'combat-flow-list-single',
        !isForcedLayout && variant === 'cards' && 'combat-flow-list-cards',
        !isForcedLayout && variant === 'grid' && 'combat-flow-list-grid',
        (isForcedLayout || variant === 'grid') && 'combat-flow-list-card-rows',
        panelListLayout === 'row' && 'combat-flow-list-forced-row',
        panelListLayout === 'column' && 'combat-flow-list-forced-column',
        isDragging && 'combat-flow-list-dragging',
        className
      )}
      data-flow-variant={flowVariant}
      data-list-layout={panelListLayout}
      data-item-count={itemCount}
    >
      {isDragging ? (
        <p className="combat-flow-list-drag-hint" aria-live="polite">
          Drop on the highlighted row
        </p>
      ) : null}
      {children}
    </div>
  );
}

function joinFlowAttrs(
  badge: string | undefined,
  meta: string | undefined,
  badgeAsPill: boolean
): string | undefined {
  if (badgeAsPill) return meta;
  const line = [badge, meta].filter(Boolean).join(' · ');
  return line || undefined;
}

interface CombatFlowRowProps extends CombatItemReorderProps {
  badge?: string;
  /** @default false — badge merges into the attrs line below the title */
  badgeAsPill?: boolean;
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
  /** Whole-row tap (shortcuts, SRD actions) */
  onClick?: () => void;
  className?: string;
  /** Persisted close key within the current combat panel */
  itemKey?: string;
}

/** Readable combat row — name, meta, description; adapts via container + grid attrs. */
export function CombatFlowRow({
  badge,
  badgeAsPill = false,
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
  onClick,
  className,
  itemKey,
  reorderable,
  orderIndex,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onDragReorderFrom,
  dragItemKey,
}: CombatFlowRowProps) {
  const { shelved, shelf, enabled } = useCombatItemShelve(itemKey, name);
  const hasDescription = Boolean(description?.trim());
  const closable = enabled && Boolean(itemKey);
  const interactive = Boolean(onClick) && active && !locked;
  const showUses = Boolean(usesLabel);
  const showTap = Boolean(onTap);
  const showToggle = Boolean(onToggle) && !locked;
  const showLock = locked;
  const showActions = showUses || showTap || showToggle || showLock;
  const attrLine = joinFlowAttrs(badge, meta, badgeAsPill);
  const rowDrag = useCombatItemRowDrag(
    reorderable,
    dragItemKey ?? itemKey,
    onDragReorderFrom
  );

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
        interactive && 'combat-flow-row-clickable',
        !showActions && 'combat-flow-row-no-actions',
        reorderable && 'combat-flow-row-has-rail',
        closable && 'combat-flow-row-closable',
        rowDrag.rowClassName,
        className
      )}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={
        interactive
          ? event => {
              if (event.defaultPrevented) return;
              onClick?.();
            }
          : undefined
      }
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
      onDragOver={rowDrag.onDragOver}
      onDragLeave={rowDrag.onDragLeave}
      onDrop={rowDrag.onDrop}
    >
      {reorderable ? (
        <CombatItemReorderRail
          title={name}
          reorderable={reorderable}
          orderIndex={orderIndex}
          canMoveUp={canMoveUp}
          canMoveDown={canMoveDown}
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          dragItemKey={dragItemKey ?? itemKey}
          className="combat-flow-row-rail"
        />
      ) : null}
      {closable ? (
        <CombatItemMinimizeButton
          label={name}
          onClick={shelf}
          className="combat-flow-row-close-btn"
        />
      ) : null}
      <div className="combat-flow-row-main">
        {badgeAsPill && badge ? (
          <span className="combat-flow-row-badge" title={badge}>
            {badge}
          </span>
        ) : null}
        <div className="combat-flow-row-body">
          <div className="combat-flow-row-head">
            <span className="combat-flow-row-name" title={name}>
              {name}
            </span>
          </div>
          {attrLine ? (
            <span className="combat-flow-row-attrs">{attrLine}</span>
          ) : null}
          {hasDescription ? (
            <p className="combat-flow-row-desc">{description}</p>
          ) : null}
        </div>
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
