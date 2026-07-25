/**
 * Hook for managing HomebrewDashboard inline panel state.
 *
 * Viewing/editing/creating happen inline in the content area (no modals on
 * the /homebrew routes): a single discriminated `panel` union drives which
 * panel — if any — replaces the tabs block.
 */
import { useCallback, useState } from 'react';

import type {
  HomebrewContent,
  HomebrewContentType,
  HomebrewVisibility,
} from '@/lib/schemas/homebrew';

export type HomebrewDashboardPanel =
  | { mode: 'view'; item: HomebrewContent }
  | {
      mode: 'edit';
      item: HomebrewContent;
      isOwner: boolean;
      /** Edit opened from the view panel — Back/Save returns to it. */
      returnToView: boolean;
    }
  | { mode: 'create'; type: HomebrewContentType }
  | null;

interface UseHomebrewDashboardDialogsOptions {
  createMutation: {
    mutateAsync: (data: {
      contentType: HomebrewContentType;
      content: HomebrewContent['content'] & { name: string };
      name: string;
      description: string;
      tags: string[];
      visibility: HomebrewVisibility;
      campaignLinks: string[];
    }) => Promise<unknown>;
  };
  updateMutation: {
    mutateAsync: (data: {
      id: string;
      updates: {
        content: HomebrewContent['content'];
        name: string;
        description?: string;
        visibility: HomebrewVisibility;
      };
    }) => Promise<unknown>;
  };
}

export function useHomebrewDashboardDialogs({
  createMutation,
  updateMutation,
}: UseHomebrewDashboardDialogsOptions) {
  const [panel, setPanel] = useState<HomebrewDashboardPanel>(null);

  const handleCreate = useCallback((type: HomebrewContentType) => {
    setPanel({ mode: 'create', type });
  }, []);

  const handleView = useCallback((item: HomebrewContent) => {
    setPanel({ mode: 'view', item });
  }, []);

  // Editors (collaborators) must not change visibility — isOwner hides it.
  const handleEdit = useCallback((item: HomebrewContent, isOwner = true) => {
    setPanel(prev => ({
      mode: 'edit',
      item,
      isOwner,
      returnToView: prev?.mode === 'view' && prev.item.id === item.id,
    }));
  }, []);

  const closePanel = useCallback(() => setPanel(null), []);

  // Back from the editor: return to the view panel when we came from it.
  const handleBackFromEdit = useCallback(() => {
    setPanel(prev =>
      prev?.mode === 'edit' && prev.returnToView
        ? { mode: 'view', item: prev.item }
        : null
    );
  }, []);

  const handleFormSubmit = useCallback(
    async (payload: {
      content: HomebrewContent['content'];
      visibility: HomebrewVisibility;
    }) => {
      const typedFormData = payload.content as {
        name: string;
        description?: string;
      } & HomebrewContent['content'];
      if (panel?.mode === 'edit') {
        const { item, returnToView } = panel;
        await updateMutation.mutateAsync({
          id: item.id,
          updates: {
            content: typedFormData,
            name: typedFormData.name,
            description: typedFormData.description ?? '',
            visibility: payload.visibility,
          },
        });
        setPanel(
          returnToView
            ? {
                mode: 'view',
                // Local merge of the edited fields; lists refresh via the
                // mutation's query invalidation. Cast is safe: the form for
                // this contentType produced the payload.
                item: {
                  ...item,
                  content: typedFormData,
                  name: typedFormData.name,
                  description: typedFormData.description ?? '',
                  visibility: payload.visibility,
                  updatedAt: new Date().toISOString(),
                } as HomebrewContent,
              }
            : null
        );
      } else if (panel?.mode === 'create') {
        await createMutation.mutateAsync({
          contentType: panel.type,
          content: typedFormData,
          name: typedFormData.name,
          description: typedFormData.description ?? '',
          tags: [],
          visibility: payload.visibility,
          campaignLinks: [],
        });
        setPanel(null);
      }
    },
    [panel, createMutation, updateMutation]
  );

  return {
    // State
    panel,
    // Actions
    handleCreate,
    handleView,
    handleEdit,
    handleFormSubmit,
    handleBackFromEdit,
    closePanel,
  };
}
