import { type ReactNode, useCallback, useState } from 'react';

import { HeritagePickFrameProvider } from './stats-heritage-pick-flow';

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
