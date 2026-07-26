import type { ReactNode } from 'react';

export type IdentityStudioSubsection = 'profile' | 'background' | 'connections';

export const IDENTITY_PANEL_EDIT_META: Record<
  IdentityStudioSubsection,
  { editTitle: string; editAriaLabel: string; editLabel: string }
> = {
  profile: {
    editTitle: 'Edit profile',
    editAriaLabel: 'Edit profile',
    editLabel: 'Edit profile',
  },
  background: {
    editTitle: 'Edit background',
    editAriaLabel: 'Edit background',
    editLabel: 'Edit background',
  },
  connections: {
    editTitle: 'Edit connections',
    editAriaLabel: 'Edit connections',
    editLabel: 'Edit connections',
  },
};

export interface IdentityStudioSurfaceCore {
  editing: boolean;
  openEdit: () => void;
  closeEdit: () => void;
  editMeta: (typeof IDENTITY_PANEL_EDIT_META)[IdentityStudioSubsection];
  readContent: ReactNode;
  editContent: ReactNode;
}
