import { type ReactNode, useCallback, useMemo, useState } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { usePickerReset } from '@/components/inventory/use-item-picker';

import {
  IdentityBackgroundEditor,
  IdentityConnectionsEditor,
  IdentityProfileEditor,
} from './identity-build-editors';
import {
  backgroundIdentityRead,
  connectionsIdentityRead,
  profileIdentityRead,
} from './identity-studio-parts';
import type { IdentityStudioSubsection } from './identity-studio-shared';
import { IDENTITY_PANEL_EDIT_META } from './identity-studio-shared';

export type IdentityStudioCoreInput = Pick<TabProps, 'state' | 'handlers'>;

/** Ephemeral read/edit state for one identity subsection panel. */
export function useIdentityStudioCore(
  subsection: IdentityStudioSubsection,
  { state, handlers }: IdentityStudioCoreInput,
  active = true
) {
  const [editing, setEditing] = useState(false);
  const closeEdit = useCallback(() => setEditing(false), []);
  const openEdit = useCallback(() => setEditing(true), []);

  usePickerReset(active, closeEdit);

  const editMeta = IDENTITY_PANEL_EDIT_META[subsection];

  const readContent = useMemo((): ReactNode => {
    switch (subsection) {
      case 'profile':
        return profileIdentityRead(state.identity);
      case 'background':
        return backgroundIdentityRead(
          state.identity,
          state.classSelection?.className
        );
      case 'connections':
        return connectionsIdentityRead(state.identity);
    }
  }, [subsection, state.identity, state.classSelection?.className]);

  const editContent = useMemo((): ReactNode => {
    switch (subsection) {
      case 'profile':
        return <IdentityProfileEditor state={state} handlers={handlers} />;
      case 'background':
        return <IdentityBackgroundEditor state={state} handlers={handlers} />;
      case 'connections':
        return <IdentityConnectionsEditor state={state} handlers={handlers} />;
    }
  }, [subsection, state, handlers]);

  return {
    editing,
    openEdit,
    closeEdit,
    editMeta,
    readContent,
    editContent,
  };
}

type IdentityStudioCore = ReturnType<typeof useIdentityStudioCore>;
