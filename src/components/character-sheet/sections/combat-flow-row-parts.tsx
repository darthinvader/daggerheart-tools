import { cn } from '@/lib/utils';

interface CombatFlowRowClassFlags {
  tone: string;
  active: boolean;
  locked: boolean;
  tapped: boolean;
  interactive: boolean;
  showActions: boolean;
  reorderable?: boolean;
  closable: boolean;
  rowDragClassName?: string;
  className?: string;
}

export function combatFlowRowClassName({
  tone,
  active,
  locked,
  tapped,
  interactive,
  showActions,
  reorderable,
  closable,
  rowDragClassName,
  className,
}: CombatFlowRowClassFlags) {
  return cn(
    'combat-flow-row',
    `combat-flow-row-${tone}`,
    !active && 'combat-flow-row-inactive',
    locked && 'combat-flow-row-locked',
    tapped && 'combat-flow-row-tapped',
    interactive && 'combat-flow-row-clickable',
    !showActions && 'combat-flow-row-no-actions',
    reorderable && 'combat-flow-row-has-rail',
    closable && 'combat-flow-row-closable',
    rowDragClassName,
    className
  );
}

interface CombatFlowRowMainProps {
  badge?: string;
  badgeAsPill: boolean;
  name: string;
  attrLine?: string;
  hasDescription: boolean;
  description?: string;
}

export function CombatFlowRowMain({
  badge,
  badgeAsPill,
  name,
  attrLine,
  hasDescription,
  description,
}: CombatFlowRowMainProps) {
  return (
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
  );
}

interface CombatFlowRowActionsProps {
  usesLabel?: string;
  onUsesClick?: () => void;
  onTap?: () => void;
  tapped: boolean;
  onToggle?: () => void;
  active: boolean;
  locked: boolean;
}

export function CombatFlowRowActions({
  usesLabel,
  onUsesClick,
  onTap,
  tapped,
  onToggle,
  active,
  locked,
}: CombatFlowRowActionsProps) {
  const showActions = Boolean(
    usesLabel || onTap || (onToggle && !locked) || locked
  );
  if (!showActions) return null;

  return (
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
  );
}
