import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CloudUpload } from 'lucide-react';

import { useAuth } from '@/components/providers';
import { Button } from '@/components/ui/button';
import { useLocalSync } from '@/hooks/use-local-sync';
import { characterQueryKeys } from '@/lib/api/query-client';
import { syncAllPendingCharacters } from '@/lib/local-characters/sync';

/** Phase A — online but local edits still need cloud upload or conflict resolution. */
export function SyncPendingBanner() {
  const { isLocalOnly } = useAuth();
  const { summary } = useLocalSync();
  const queryClient = useQueryClient();

  const syncMutation = useMutation({
    mutationFn: syncAllPendingCharacters,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.all });
    },
  });

  if (isLocalOnly || summary.total === 0) return null;

  const syncing = syncMutation.isPending;

  return (
    <div
      className="border-b border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-center text-xs text-sky-950 dark:text-sky-50"
      role="status"
    >
      {summary.conflicts > 0 ? (
        <AlertTriangle className="mr-1.5 inline size-3.5 align-text-bottom text-amber-600 dark:text-amber-400" />
      ) : (
        <CloudUpload className="mr-1.5 inline size-3.5 align-text-bottom" />
      )}
      {summary.pending > 0 ? (
        <span>
          {summary.pending} character{summary.pending === 1 ? '' : 's'} with
          unsynced changes on this device.
        </span>
      ) : null}
      {summary.pending > 0 && summary.conflicts > 0 ? (
        <span className="mx-1">·</span>
      ) : null}
      {summary.conflicts > 0 ? (
        <span>
          {summary.conflicts} sync conflict
          {summary.conflicts === 1 ? '' : 's'} — open the character sheet to
          choose which copy to keep.
        </span>
      ) : null}
      {summary.pending > 0 ? (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="ml-2 h-auto p-0 text-xs text-sky-900 underline dark:text-sky-100"
          disabled={syncing}
          onClick={() => syncMutation.mutate()}
        >
          {syncing ? 'Syncing…' : 'Sync now'}
        </Button>
      ) : null}
    </div>
  );
}
