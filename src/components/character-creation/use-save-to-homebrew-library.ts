/**
 * Save-to-library side action for inline custom creations (advanced mode).
 *
 * Wraps the homebrew create mutation with auth gating + toast feedback so
 * creation sections can offer "Save to my homebrew library" without owning
 * mutation plumbing. Always saves as visibility 'private' with untouched
 * tags/campaign links; never blocks the creation flow.
 */
import { useCallback } from 'react';
import { toast } from 'sonner';

import { useAuth } from '@/components/providers';
import type { CreateHomebrewContentInput } from '@/features/homebrew/homebrew-storage-types';
import { useCreateHomebrewContent } from '@/features/homebrew/use-homebrew-query';

export type SaveToLibraryInput = Pick<
  CreateHomebrewContentInput,
  'contentType' | 'content' | 'name' | 'description'
>;

export function useSaveToHomebrewLibrary() {
  const { isAuthenticated } = useAuth();
  const mutation = useCreateHomebrewContent();

  const saveToLibrary = useCallback(
    (input: SaveToLibraryInput) => {
      mutation.mutate(
        { ...input, visibility: 'private' },
        {
          onSuccess: () => toast.success('Saved to your homebrew library'),
          onError: error =>
            toast.error('Could not save to your homebrew library', {
              description: error.message,
            }),
        }
      );
    },
    [mutation]
  );

  return {
    saveToLibrary,
    isSavingToLibrary: mutation.isPending,
    // Local-only users have no Supabase-backed library to save into.
    canSaveToLibrary: isAuthenticated,
  };
}
