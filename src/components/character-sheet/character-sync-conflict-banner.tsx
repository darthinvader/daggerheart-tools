import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLocalSync } from '@/hooks/use-local-sync';
import {
  type CharacterRecord,
  fetchCharacterRemote,
} from '@/lib/api/characters';
import { characterQueryKeys } from '@/lib/api/query-client';
import {
  diffCharacterRecords,
  formatSyncMetadataLabel,
} from '@/lib/local-characters/conflict-diff';
import { formatHlcTimestamp } from '@/lib/local-characters/hlc';
import {
  recoverPhantomSyncConflict,
  resolveConflictKeepLocal,
  resolveConflictUseCloud,
  resolveConflictWithSectionPicks,
} from '@/lib/local-characters/sync';
import {
  ConflictChooseView,
  ConflictDialogFooter,
  ConflictReviewView,
} from './character-sync-conflict-dialog-parts';

interface CharacterSyncConflictBannerProps {
  characterId: string;
  readOnly?: boolean;
}

type ConflictMode = 'choose' | 'review';
type ConflictAction = 'keepLocal' | 'useCloud' | 'merge';

const ACTION_MESSAGES: Record<
  ConflictAction,
  { success: string; error: string }
> = {
  keepLocal: {
    success: 'Your copy was saved to the cloud',
    error: 'Could not save your copy',
  },
  useCloud: {
    success: 'Cloud copy loaded',
    error: 'Could not load cloud copy',
  },
  merge: {
    success: 'Merged copy saved to the cloud',
    error: 'Could not save merged copy',
  },
};

function CharacterSyncConflictDialog({
  characterId,
  open,
  onOpenChange,
}: {
  characterId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<ConflictMode>('choose');
  const { entry: localEntry } = useLocalSync(characterId);

  const cloudQuery = useQuery({
    queryKey: ['character-sync-cloud', characterId],
    queryFn: () => fetchCharacterRemote(characterId),
    enabled: open && Boolean(characterId),
  });

  const sections = useMemo(() => {
    if (!localEntry || !cloudQuery.data) return [];
    return diffCharacterRecords(localEntry.record, cloudQuery.data);
  }, [cloudQuery.data, localEntry]);

  const [sectionPicks, setSectionPicks] = useState<
    Record<string, 'local' | 'cloud'>
  >({});

  const defaultSectionPicks = useMemo(() => {
    const picks: Record<string, 'local' | 'cloud'> = {};
    for (const section of sections) {
      picks[section.id] = 'local';
    }
    return picks;
  }, [sections]);

  const resolvedSectionPicks = useMemo(
    () => ({ ...defaultSectionPicks, ...sectionPicks }),
    [defaultSectionPicks, sectionPicks]
  );

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: characterQueryKeys.all });
    void queryClient.invalidateQueries({
      queryKey: characterQueryKeys.detail(characterId),
    });
  }, [characterId, queryClient]);

  const resolveMutation = useMutation({
    mutationFn: async (action: ConflictAction): Promise<CharacterRecord> => {
      if (action === 'keepLocal') return resolveConflictKeepLocal(characterId);
      if (action === 'useCloud') return resolveConflictUseCloud(characterId);
      return resolveConflictWithSectionPicks(characterId, resolvedSectionPicks);
    },
    onSuccess: (_, action) => {
      toast.success(ACTION_MESSAGES[action].success);
      invalidate();
      onOpenChange(false);
      setMode('choose');
    },
    onError: (error: Error, action) => {
      toast.error(ACTION_MESSAGES[action].error, {
        description: error.message,
      });
    },
  });

  const busy = resolveMutation.isPending || cloudQuery.isLoading;

  const localLabel =
    localEntry?.deviceLabel ??
    formatSyncMetadataLabel(localEntry?.record.syncMetadata) ??
    'This device';
  const cloudLabel =
    formatSyncMetadataLabel(cloudQuery.data?.syncMetadata) ?? 'Cloud';
  const localEdited = localEntry?.lastEditedHlc
    ? formatHlcTimestamp(localEntry.lastEditedHlc)
    : localEntry?.lastEditedAt
      ? new Date(localEntry.lastEditedAt).toLocaleString()
      : null;
  const cloudEdited = cloudQuery.data?.syncMetadata?.hlc
    ? formatHlcTimestamp(cloudQuery.data.syncMetadata.hlc)
    : cloudQuery.data?.updatedAt
      ? new Date(cloudQuery.data.updatedAt).toLocaleString()
      : null;

  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (!next) setMode('choose');
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[min(90vh,640px)] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-500" />
            Sync conflict
          </DialogTitle>
          <DialogDescription>
            This character changed on another device while you were offline.
            Pick which copy to keep, or review differences section by section.
          </DialogDescription>
        </DialogHeader>

        {mode === 'choose' ? (
          <ConflictChooseView
            busy={busy}
            localLabel={localLabel}
            cloudLabel={cloudLabel}
            localEdited={localEdited}
            cloudEdited={cloudEdited}
            onKeepLocal={() => resolveMutation.mutate('keepLocal')}
            onUseCloud={() => resolveMutation.mutate('useCloud')}
          />
        ) : (
          <ConflictReviewView
            sections={sections}
            isCloudLoading={cloudQuery.isLoading}
            resolvedSectionPicks={resolvedSectionPicks}
            localLabel={localLabel}
            cloudLabel={cloudLabel}
            onPick={(sectionId, value) =>
              setSectionPicks(current => ({ ...current, [sectionId]: value }))
            }
          />
        )}

        <ConflictDialogFooter
          mode={mode}
          busy={busy}
          hasSections={sections.length > 0}
          onReview={() => setMode('review')}
          onDecideLater={() => onOpenChange(false)}
          onBack={() => setMode('choose')}
          onMerge={() => resolveMutation.mutate('merge')}
        />
      </DialogContent>
    </Dialog>
  );
}

/** Inline alert on the character sheet when this copy is in conflict (Phase C). */
export function CharacterSyncConflictBanner({
  characterId,
  readOnly = false,
}: CharacterSyncConflictBannerProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { summary, entry } = useLocalSync(characterId);

  useEffect(() => {
    if (readOnly || entry?.status !== 'conflict') return;
    void recoverPhantomSyncConflict(characterId).then(result => {
      if (result !== 'recovered') return;
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.all });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.detail(characterId),
      });
    });
  }, [characterId, entry?.status, queryClient, readOnly]);

  if (readOnly || entry?.status !== 'conflict') return null;

  return (
    <>
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-950 dark:text-amber-50"
        role="alert"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <AlertTriangle className="size-3.5 shrink-0" />
          <span>
            Sync conflict — your offline edits differ from the cloud copy.
          </span>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-7 shrink-0 border-amber-500/50 text-xs"
          onClick={() => setOpen(true)}
        >
          Resolve
        </Button>
      </div>
      <CharacterSyncConflictDialog
        characterId={characterId}
        open={open}
        onOpenChange={setOpen}
      />
      {summary.conflicts > 1 ? (
        <p className="text-muted-foreground mt-1 text-[10px]">
          {summary.conflicts - 1} other character
          {summary.conflicts - 1 === 1 ? '' : 's'} also need resolution.
        </p>
      ) : null}
    </>
  );
}
