import { useState } from 'react';

import {
  AbsentCompanion,
  type CompanionEditState,
  PresentCompanion,
} from './companion-display-parts';
import {
  type CompanionDisplayVariant,
  type CompanionState,
  DEFAULT_COMPANION_STATE,
} from './types';

interface CompanionDisplayProps {
  companion: CompanionState | undefined;
  onChange: (companion: CompanionState | undefined) => void;
  isHomebrew?: boolean;
  onDisable?: () => void;
  /** Grid panels render one subsection at a time. */
  variant?: CompanionDisplayVariant;
  /** Hide outer section chrome when nested in a grid panel. */
  hideShell?: boolean;
  /** Keep a draft companion object even when name is blank (build section). */
  studioMode?: boolean;
}

export function CompanionDisplay({
  companion,
  onChange,
  isHomebrew,
  onDisable,
  variant = 'full',
  hideShell = false,
  studioMode = false,
}: CompanionDisplayProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<CompanionState>(DEFAULT_COMPANION_STATE);

  const edit: CompanionEditState = {
    isEditing,
    draft,
    onDraftChange: setDraft,
    onEdit: () => {
      setDraft(companion ?? DEFAULT_COMPANION_STATE);
      setIsEditing(true);
    },
    onClose: () => setIsEditing(false),
    onSave: () => {
      if (studioMode || hideShell) {
        onChange(draft);
      } else {
        onChange(draft.name ? draft : undefined);
      }
      setIsEditing(false);
    },
    onRemove: () => {
      onChange(undefined);
      setIsEditing(false);
    },
  };

  if (!companion) {
    return (
      <AbsentCompanion
        isHomebrew={isHomebrew}
        onDisable={onDisable}
        hideShell={hideShell}
        edit={edit}
      />
    );
  }

  return (
    <PresentCompanion
      companion={companion}
      onChange={onChange}
      isHomebrew={isHomebrew}
      onDisable={onDisable}
      variant={variant}
      hideShell={hideShell}
      edit={edit}
    />
  );
}
