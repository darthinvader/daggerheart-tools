import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Cloud, Laptop } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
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
import { cn } from '@/lib/utils';

interface CharacterSyncConflictBannerProps {
  characterId: string;
  readOnly?: boolean;
}

type ConflictMode = 'choose' | 'review';
type ConflictAction = 'keepLocal' | 'useCloud' | 'merge';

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
      if (action === 'keepLocal') {
        toast.success('Your copy was saved to the cloud');
      } else if (action === 'useCloud') {
        toast.success('Cloud copy loaded');
      } else {
        toast.success('Merged copy saved to the cloud');
      }
      invalidate();
      onOpenChange(false);
      setMode('choose');
    },
    onError: (error: Error, action) => {
      const message =
        action === 'keepLocal'
          ? 'Could not save your copy'
          : action === 'useCloud'
            ? 'Could not load cloud copy'
            : 'Could not save merged copy';
      toast.error(message, { description: error.message });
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
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy}
              className={cn(
                'border-border/60 hover:bg-muted/40 rounded-lg border p-3 text-left transition-colors',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none'
              )}
              onClick={() => resolveMutation.mutate('keepLocal')}
            >
              <div className="mb-1 flex items-center gap-1.5 font-medium">
                <Laptop className="size-4" />
                Keep this device
              </div>
              <p className="text-muted-foreground text-xs">{localLabel}</p>
              {localEdited ? (
                <p className="text-muted-foreground mt-1 text-[10px]">
                  Edited {localEdited}
                </p>
              ) : null}
            </button>
            <button
              type="button"
              disabled={busy}
              className={cn(
                'border-border/60 hover:bg-muted/40 rounded-lg border p-3 text-left transition-colors',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none'
              )}
              onClick={() => resolveMutation.mutate('useCloud')}
            >
              <div className="mb-1 flex items-center gap-1.5 font-medium">
                <Cloud className="size-4" />
                Use cloud
              </div>
              <p className="text-muted-foreground text-xs">{cloudLabel}</p>
              {cloudEdited ? (
                <p className="text-muted-foreground mt-1 text-[10px]">
                  Edited {cloudEdited}
                </p>
              ) : null}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {sections.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                {cloudQuery.isLoading
                  ? 'Loading cloud copy…'
                  : 'No section differences detected — copies may differ only in metadata.'}
              </p>
            ) : (
              sections.map(section => (
                <div
                  key={section.id}
                  className="border-border/60 rounded-lg border p-3"
                >
                  <p className="mb-2 text-sm font-medium">{section.label}</p>
                  <ToggleGroup
                    type="single"
                    value={resolvedSectionPicks[section.id]}
                    onValueChange={value => {
                      if (value !== 'local' && value !== 'cloud') return;
                      setSectionPicks(current => ({
                        ...current,
                        [section.id]: value,
                      }));
                    }}
                    className="flex w-full flex-col gap-2"
                  >
                    <ToggleGroupItem
                      value="local"
                      className="h-auto min-h-10 w-full justify-start px-3 py-2 text-left whitespace-normal"
                    >
                      <div>
                        <span className="text-xs font-medium">
                          {localLabel}
                        </span>
                        <span className="text-muted-foreground mt-0.5 block text-[10px] font-normal break-all">
                          {section.localSummary}
                        </span>
                      </div>
                    </ToggleGroupItem>
                    <ToggleGroupItem
                      value="cloud"
                      className="h-auto min-h-10 w-full justify-start px-3 py-2 text-left whitespace-normal"
                    >
                      <div>
                        <span className="text-xs font-medium">
                          {cloudLabel}
                        </span>
                        <span className="text-muted-foreground mt-0.5 block text-[10px] font-normal break-all">
                          {section.cloudSummary}
                        </span>
                      </div>
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
              ))
            )}
          </div>
        )}

        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
          {mode === 'choose' ? (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={busy || sections.length === 0}
                onClick={() => setMode('review')}
              >
                Review differences
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => onOpenChange(false)}
              >
                Decide later
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setMode('choose')}
              >
                Back
              </Button>
              <Button
                type="button"
                disabled={busy || sections.length === 0}
                onClick={() => resolveMutation.mutate('merge')}
              >
                Save merged copy
              </Button>
            </>
          )}
        </DialogFooter>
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
