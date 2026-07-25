/**
 * Homebrew Dashboard Section Components
 *
 * Extracted section components for HomebrewDashboard to reduce complexity.
 */
import { Beaker, Folder, Lightbulb, Loader2 } from 'lucide-react';
import type { RefObject } from 'react';
import { useState } from 'react';

import { GmEmptyState } from '@/components/gm/gm-surface';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DESIGN_PRINCIPLES } from '@/lib/homebrew/guidance';

import { HOMEBREW_PAGE_SHELL } from './-page-shell';

// ─────────────────────────────────────────────────────────────────────────────
// Sign In Required Card
// ─────────────────────────────────────────────────────────────────────────────

interface SignInRequiredCardProps {
  onSignIn: () => void;
}

export function SignInRequiredCard({ onSignIn }: SignInRequiredCardProps) {
  return (
    <div className={HOMEBREW_PAGE_SHELL}>
      <div className="mx-auto max-w-md">
        <GmEmptyState
          icon={Beaker}
          title="Sign in required"
          description="Please sign in to access your homebrew content."
          action={
            <Button size="sm" className="h-8" onClick={onSignIn}>
              Sign In
            </Button>
          }
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Infinite Scroll Loader
// ─────────────────────────────────────────────────────────────────────────────

interface InfiniteScrollLoaderProps {
  loadMoreRef: RefObject<HTMLDivElement | null>;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  hasContent: boolean;
}

export function InfiniteScrollLoader({
  loadMoreRef,
  isFetchingNextPage,
  hasNextPage,
  hasContent,
}: InfiniteScrollLoaderProps) {
  return (
    <div ref={loadMoreRef} className="py-3 text-center">
      {isFetchingNextPage && (
        <div className="flex items-center justify-center gap-2">
          <Loader2 className="size-4 animate-spin" />
          <span className="text-muted-foreground text-xs">Loading more...</span>
        </div>
      )}
      {!hasNextPage && hasContent && (
        <p className="text-muted-foreground text-xs">
          You've reached the end of your homebrew content.
        </p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Design Principles Dialog (Homebrew Kit guidance)
// ─────────────────────────────────────────────────────────────────────────────

/** Header-affordance button + dialog listing the Homebrew Kit principles. */
export function DesignPrinciplesDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-8 gap-1.5"
        onClick={() => setOpen(true)}
      >
        <Lightbulb className="size-3.5" />
        Design Principles
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-md bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Lightbulb className="size-3.5" />
              </span>
              Design Principles
            </DialogTitle>
            <DialogDescription>
              These seven principles come from the official Daggerheart Homebrew
              Kit — keep them in mind when authoring custom content.
            </DialogDescription>
          </DialogHeader>
          <ol className="space-y-3 py-1">
            {DESIGN_PRINCIPLES.map((principle, index) => (
              <li key={principle.title} className="flex gap-2.5">
                <span className="bg-muted text-muted-foreground mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm leading-tight font-medium">
                    {principle.title}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                    {principle.body}
                  </p>
                  {principle.tips.length > 0 && (
                    <ul className="text-muted-foreground mt-1 list-disc space-y-0.5 pl-4 text-xs leading-relaxed">
                      {principle.tips.map(tip => (
                        <li key={tip}>{tip}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Create Collection Dialog
// ─────────────────────────────────────────────────────────────────────────────

interface CreateCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  onNameChange: (name: string) => void;
  description: string;
  onDescriptionChange: (description: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export function CreateCollectionDialog({
  open,
  onOpenChange,
  name,
  onNameChange,
  description,
  onDescriptionChange,
  onSubmit,
  isSubmitting,
}: CreateCollectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Folder className="size-3.5" />
            </span>
            Create Collection
          </DialogTitle>
          <DialogDescription>
            Create a new collection to organize your homebrew content.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <Label htmlFor="collection-name" className="text-xs">
              Name
            </Label>
            <Input
              id="collection-name"
              className="h-8"
              placeholder="My Collection"
              value={name}
              onChange={e => onNameChange(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="collection-description" className="text-xs">
              Description (optional)
            </Label>
            <Input
              id="collection-description"
              className="h-8"
              placeholder="A brief description..."
              value={description}
              onChange={e => onDescriptionChange(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={onSubmit}
            disabled={!name.trim() || isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
