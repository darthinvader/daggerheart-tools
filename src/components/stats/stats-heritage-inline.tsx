import { Slash, Zap } from 'lucide-react';
import { type ReactNode, useCallback, useState } from 'react';

import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { ICON_SIZE_MD } from '@/lib/icons';
import { cn } from '@/lib/utils';

import { HeritagePickFrameProvider } from './stats-heritage-pick-flow';
import { HeritageFeatureChip } from './stats-heritage-studio';

function heritageEditFromEvent(event: React.MouseEvent | React.KeyboardEvent) {
  const target = event.target;
  if (!(target instanceof Element)) return true;
  return !target.closest('[data-heritage-interactive]');
}

export function StatsHeritageReadShell({
  editLabel,
  onEdit,
  children,
}: {
  editLabel: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="stats-heritage-summary-btn group"
      role="button"
      tabIndex={0}
      aria-label={editLabel}
      onClick={event => {
        if (heritageEditFromEvent(event)) onEdit();
      }}
      onKeyDown={event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        if (heritageEditFromEvent(event)) onEdit();
      }}
    >
      <div className="stats-heritage-summary heritage-read-shell">
        {children}
      </div>
      <span className="stats-heritage-summary-hint" aria-hidden>
        Edit
      </span>
    </div>
  );
}

export function useHeritageEditPanel<T>({
  editTitle,
  editAriaLabel,
  editLabel,
  onCommit,
  renderPicker,
  renderRead,
}: {
  editTitle: string;
  editAriaLabel: string;
  editLabel: string;
  onCommit: (value: T) => void;
  renderPicker: (commit: (value: T) => void) => ReactNode;
  renderRead: ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const closeEdit = useCallback(() => setEditing(false), []);
  const openEdit = useCallback(() => setEditing(true), []);
  const commit = useCallback(
    (value: T) => {
      onCommit(value);
      setEditing(false);
    },
    [onCommit]
  );

  const body = editing ? (
    <HeritagePickFrameProvider
      title={editTitle}
      ariaLabel={editAriaLabel}
      onClose={closeEdit}
    >
      {renderPicker(commit)}
    </HeritagePickFrameProvider>
  ) : (
    <StatsHeritageReadShell editLabel={editLabel} onEdit={openEdit}>
      {renderRead}
    </StatsHeritageReadShell>
  );

  return { editing, body };
}

export function StatsHeritageFeatureBlock({
  label,
  name,
  description,
  tone,
  enabled = true,
  locked = false,
  levelGated = false,
  onToggle,
  compact,
}: {
  label: string;
  name: string;
  description?: string;
  tone: 'primary' | 'secondary' | 'community';
  enabled?: boolean;
  locked?: boolean;
  levelGated?: boolean;
  onToggle?: () => void;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div
        className={cn(
          'heritage-read-feature-chip-row',
          !enabled && 'heritage-read-feature-chip-row-disabled',
          locked && 'heritage-read-feature-chip-row-locked',
          levelGated && 'heritage-read-feature-chip-row-level-gated'
        )}
      >
        <HeritageFeatureChip
          label={label}
          name={name}
          description={description}
          tone={tone === 'community' ? 'community' : tone}
        />
        {onToggle ? (
          <SmartTooltip
            content={enabled ? 'Deactivate bonuses' : 'Activate bonuses'}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                'stats-heritage-feature-toggle stats-heritage-feature-toggle-compact',
                enabled
                  ? 'text-amber-600 hover:text-amber-700'
                  : 'text-muted-foreground'
              )}
              aria-pressed={enabled}
              data-heritage-interactive=""
              onClick={event => {
                event.stopPropagation();
                onToggle();
              }}
            >
              {enabled ? (
                <Zap size={ICON_SIZE_MD} aria-hidden />
              ) : (
                <Slash size={ICON_SIZE_MD} aria-hidden />
              )}
            </Button>
          </SmartTooltip>
        ) : null}
      </div>
    );
  }

  const stripeClass =
    tone === 'primary'
      ? 'stats-heritage-stripe-ancestry'
      : tone === 'secondary'
        ? 'stats-heritage-stripe-community'
        : 'stats-heritage-stripe-class';

  return (
    <div
      className={cn(
        'stats-heritage-feature-block',
        `stats-heritage-feature-block-${tone}`,
        !enabled && 'stats-heritage-feature-block-disabled',
        locked && 'stats-heritage-feature-block-locked',
        levelGated && 'stats-heritage-feature-block-level-gated'
      )}
    >
      <div className="stats-heritage-row">
        <div className={cn('stats-heritage-stripe', stripeClass)} />
        <div className="stats-heritage-row-body">
          <div className="stats-heritage-row-head">
            <div className="stats-heritage-row-copy">
              <span className="stats-heritage-row-label">{label}</span>
              <span className="stats-heritage-row-value">{name}</span>
            </div>
            {onToggle ? (
              <SmartTooltip
                content={enabled ? 'Deactivate bonuses' : 'Activate bonuses'}
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={cn(
                    'stats-heritage-feature-toggle',
                    enabled
                      ? 'text-amber-600 hover:text-amber-700'
                      : 'text-muted-foreground'
                  )}
                  aria-pressed={enabled}
                  data-heritage-interactive=""
                  onClick={event => {
                    event.stopPropagation();
                    onToggle();
                  }}
                >
                  {enabled ? (
                    <Zap size={ICON_SIZE_MD} aria-hidden />
                  ) : (
                    <Slash size={ICON_SIZE_MD} aria-hidden />
                  )}
                </Button>
              </SmartTooltip>
            ) : null}
          </div>
          {description ? (
            <p className="stats-heritage-feature-desc">{description}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
