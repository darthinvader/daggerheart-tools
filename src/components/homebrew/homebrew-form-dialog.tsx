/**
 * Homebrew Form Dialog
 *
 * Dialog wrapper that displays the appropriate form based on content type.
 * The visibility strip + form wiring live in homebrew-form-shared.tsx
 * (shared with the inline editor panel).
 */
import { Split } from 'lucide-react';

import { CONTENT_TYPE_CONFIG } from '@/components/homebrew/homebrew-list-config';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type {
  HomebrewContent,
  HomebrewContentType,
  HomebrewVisibility,
} from '@/lib/schemas/homebrew';
import { getContentTypeLabel } from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import { HomebrewFormBody } from './homebrew-form-shared';

interface HomebrewFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contentType: HomebrewContentType;
  initialData?: HomebrewContent;
  onSubmit: (data: {
    content: HomebrewContent['content'];
    visibility: HomebrewVisibility;
  }) => void;
  isSubmitting?: boolean;
  defaultVisibility?: HomebrewVisibility;
  /** Editors (collaborators) get false — the Visibility section is hidden. */
  isOwner?: boolean;
}

export function HomebrewFormDialog({
  open,
  onOpenChange,
  contentType,
  initialData,
  onSubmit,
  isSubmitting = false,
  defaultVisibility = 'draft',
  isOwner = true,
}: HomebrewFormDialogProps) {
  const resetKey = `${open ? 'open' : 'closed'}-${contentType}-${
    initialData?.id ?? 'new'
  }-${defaultVisibility}-${isOwner ? 'owner' : 'editor'}`;

  return (
    <HomebrewFormDialogBody
      key={resetKey}
      open={open}
      onOpenChange={onOpenChange}
      contentType={contentType}
      initialData={initialData}
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
      defaultVisibility={defaultVisibility}
      isOwner={isOwner}
    />
  );
}

function HomebrewFormDialogBody({
  open,
  onOpenChange,
  contentType,
  initialData,
  onSubmit,
  isSubmitting = false,
  defaultVisibility = 'draft',
  isOwner = true,
}: HomebrewFormDialogProps) {
  const handleCancel = () => onOpenChange(false);

  const typeConfig = CONTENT_TYPE_CONFIG[contentType];
  const TypeIcon = typeConfig.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="h-full w-full gap-3 overflow-y-auto p-4 sm:h-auto sm:max-h-[92vh] sm:max-w-4xl"
      >
        <DialogHeader className="gap-1">
          <div className="flex items-center gap-2 pr-6">
            <div
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-md',
                typeConfig.iconSquare
              )}
            >
              <TypeIcon className="size-3.5" aria-hidden />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-base leading-tight">
                {initialData ? 'Edit' : 'New'}{' '}
                {getContentTypeLabel(contentType)}
              </DialogTitle>
              {initialData?.forkedFrom && initialData.forkedFromName ? (
                <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[11px] leading-snug">
                  <Split className="size-3 shrink-0" aria-hidden />
                  <span className="truncate">
                    Split from {initialData.forkedFromName}
                  </span>
                </p>
              ) : (
                <p className="text-muted-foreground mt-0.5 text-xs leading-snug">
                  Guidance from the official Homebrew Kit is built into the
                  editor.
                </p>
              )}
            </div>
          </div>
        </DialogHeader>
        <HomebrewFormBody
          contentType={contentType}
          initialData={initialData}
          onSubmit={onSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          defaultVisibility={defaultVisibility}
          isOwner={isOwner}
        />
      </DialogContent>
    </Dialog>
  );
}
