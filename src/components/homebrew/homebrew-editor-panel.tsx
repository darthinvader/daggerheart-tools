/**
 * Homebrew Editor Panel
 *
 * Inline create/edit/split form for the /homebrew routes — replaces
 * HomebrewFormDialog there (the dialog remains for the campaign homebrew
 * tab). Renders the shared HomebrewFormBody with its own sticky footer; the
 * footer Save triggers the embedded type form via requestSubmit.
 */
import { ArrowLeft, Loader2, Split } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import type {
  HomebrewContent,
  HomebrewContentType,
  HomebrewVisibility,
} from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import { HomebrewFormBody } from './homebrew-form-shared';
import { HomebrewHistoryPanel } from './homebrew-history-panel';
import { CONTENT_TYPE_CONFIG } from './homebrew-list-config';

interface HomebrewEditorPanelProps {
  contentType: HomebrewContentType;
  /** Present for edit + split flows; absent for a fresh create. */
  initialData?: HomebrewContent;
  /** Editors (collaborators) get false — the Visibility section is hidden. */
  isOwner?: boolean;
  defaultVisibility?: HomebrewVisibility;
  onSubmit: (data: {
    content: HomebrewContent['content'];
    visibility: HomebrewVisibility;
  }) => void;
  isSubmitting?: boolean;
  onBack: () => void;
}

export function HomebrewEditorPanel({
  contentType,
  initialData,
  isOwner = true,
  defaultVisibility = 'draft',
  onSubmit,
  isSubmitting = false,
  onBack,
}: HomebrewEditorPanelProps) {
  const config = CONTENT_TYPE_CONFIG[contentType];
  const TypeIcon = config.icon;
  const formAreaRef = useRef<HTMLDivElement>(null);

  // The per-type form owns validation/submit; the footer button proxies it.
  const handleSave = () => {
    formAreaRef.current?.querySelector('form')?.requestSubmit();
  };

  // Remount the form when switching type/item so local form state resets
  // (mirrors the dialog's resetKey).
  const resetKey = `${contentType}-${initialData?.id ?? 'new'}-${
    initialData?.name ?? ''
  }-${defaultVisibility}-${isOwner ? 'owner' : 'editor'}`;

  return (
    <div
      data-testid="homebrew-editor-panel"
      className="border-border/60 bg-background flex h-full flex-col rounded-lg border"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={onBack}
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          Back
        </Button>
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-md',
            config.iconSquare
          )}
        >
          <TypeIcon className="size-3.5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">
            {initialData
              ? `Edit ${initialData.name}`
              : `New ${config.singularLabel}`}
          </h2>
          {initialData?.forkedFrom && initialData.forkedFromName && (
            <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[11px]">
              <Split className="size-3 shrink-0" aria-hidden />
              <span className="truncate">
                Split from {initialData.forkedFromName}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Body — same grid as the view panel: wide form + history rail */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div ref={formAreaRef} className="min-w-0">
            <HomebrewFormBody
              key={resetKey}
              contentType={contentType}
              initialData={initialData}
              onSubmit={onSubmit}
              onCancel={onBack}
              isSubmitting={isSubmitting}
              defaultVisibility={defaultVisibility}
              isOwner={isOwner}
              showActions={false}
            />
          </div>

          {initialData?.id && (
            <aside className="flex flex-col">
              <div className="min-h-[160px] flex-1">
                <HomebrewHistoryPanel homebrewId={initialData.id} />
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-background flex items-center justify-end gap-2 border-t px-3 py-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1 text-xs"
          onClick={onBack}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          size="sm"
          className="h-8 gap-1 text-xs"
          onClick={handleSave}
          disabled={isSubmitting}
        >
          {isSubmitting && (
            <Loader2 className="size-3.5 animate-spin" aria-hidden />
          )}
          {isSubmitting ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </div>
  );
}
