/**
 * Homebrew Share Dialog
 *
 * Invite collaborators by email and manage who can view or co-author
 * a homebrew item. Compact GM-chrome styling.
 */
import { Share2, Trash2, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useAddHomebrewCollaborator,
  useHomebrewCollaborators,
  useRemoveHomebrewCollaborator,
} from '@/features/homebrew/use-homebrew-query';
import type {
  HomebrewCollaborator,
  HomebrewCollaboratorRole,
  HomebrewContent,
} from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

interface HomebrewShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  content: HomebrewContent;
}

const ROLE_HINTS: Record<HomebrewCollaboratorRole, string> = {
  viewer: 'Can read and split this content.',
  editor: 'Can co-author changes.',
};

function RoleBadge({ role }: { role: HomebrewCollaboratorRole }) {
  return (
    <span
      className={cn(
        'rounded px-1.5 py-0.5 text-[10px] font-medium',
        role === 'editor'
          ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
          : 'bg-muted/60 text-muted-foreground'
      )}
    >
      {role === 'editor' ? 'Editor' : 'Viewer'}
    </span>
  );
}

function CollaboratorRow({
  collaborator,
  onRemove,
  isRemoving,
}: {
  collaborator: HomebrewCollaborator;
  onRemove: () => void;
  isRemoving: boolean;
}) {
  const [confirming, setConfirming] = useState(false);

  // Auto-reset the two-tap confirm after a few seconds
  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 3000);
    return () => clearTimeout(timer);
  }, [confirming]);

  const handleRemoveClick = () => {
    if (confirming) {
      onRemove();
      setConfirming(false);
    } else {
      setConfirming(true);
    }
  };

  return (
    <div className="border-border/60 flex items-center gap-2 rounded-lg border px-2 py-1.5">
      <div className="bg-muted/60 text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-md">
        <User className="size-3.5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">
          {collaborator.displayName ?? collaborator.email}
        </p>
        {collaborator.displayName && (
          <p className="text-muted-foreground truncate text-[11px]">
            {collaborator.email}
          </p>
        )}
      </div>
      <RoleBadge role={collaborator.role} />
      <Button
        variant="ghost"
        size={confirming ? 'sm' : 'icon'}
        className={cn(
          'shrink-0',
          confirming
            ? 'text-destructive hover:text-destructive h-7 px-2 text-[11px]'
            : 'text-muted-foreground hover:text-destructive size-7'
        )}
        title={confirming ? 'Confirm removal' : 'Remove collaborator'}
        onClick={handleRemoveClick}
        disabled={isRemoving}
      >
        {confirming ? 'Remove?' : <Trash2 className="size-3.5" />}
      </Button>
    </div>
  );
}

export function HomebrewShareDialog({
  open,
  onOpenChange,
  content,
}: HomebrewShareDialogProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<HomebrewCollaboratorRole>('viewer');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const { data: collaborators, isLoading } = useHomebrewCollaborators(
    content.id
  );
  const addCollaborator = useAddHomebrewCollaborator();
  const removeCollaborator = useRemoveHomebrewCollaborator();

  const handleInvite = async () => {
    const trimmed = email.trim();
    if (!trimmed) return;
    setInviteError(null);
    try {
      await addCollaborator.mutateAsync({
        homebrewId: content.id,
        email: trimmed,
        role,
      });
      toast.success(`Shared "${content.name}" with ${trimmed}.`);
      setEmail('');
    } catch (error) {
      setInviteError(
        error instanceof Error ? error.message : 'Failed to share this content.'
      );
    }
  };

  const handleRemove = (userId: string) => {
    removeCollaborator.mutate(
      { homebrewId: content.id, userId },
      {
        onSuccess: () => toast.success('Collaborator removed.'),
        onError: error =>
          toast.error(
            error instanceof Error
              ? error.message
              : 'Failed to remove collaborator.'
          ),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-3 p-4 sm:max-w-md">
        <DialogHeader className="gap-1">
          <DialogTitle className="flex items-center gap-2 text-base">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Share2 className="size-3.5" aria-hidden />
            </span>
            <span className="truncate">Share &quot;{content.name}&quot;</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Viewers can read and split; editors can co-author changes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {/* Invite row */}
          <div className="space-y-1.5">
            <div className="flex items-end gap-1.5">
              <div className="min-w-0 flex-1 space-y-1">
                <Label htmlFor="collaborator-email" className="text-xs">
                  Invite by email
                </Label>
                <Input
                  id="collaborator-email"
                  type="email"
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    setInviteError(null);
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleInvite();
                    }
                  }}
                  placeholder="Collaborator email"
                  className="h-8 text-xs"
                />
              </div>
              <Select
                value={role}
                onValueChange={value =>
                  setRole(value as HomebrewCollaboratorRole)
                }
              >
                <SelectTrigger
                  aria-label="Collaborator role"
                  className="h-8 w-28 shrink-0 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                </SelectContent>
              </Select>
              <Button
                size="sm"
                className="h-8 shrink-0"
                onClick={() => void handleInvite()}
                disabled={!email.trim() || addCollaborator.isPending}
              >
                {addCollaborator.isPending ? 'Inviting...' : 'Invite'}
              </Button>
            </div>
            <p className="text-muted-foreground text-[11px]">
              {ROLE_HINTS[role]}
            </p>
            {inviteError && (
              <p className="text-destructive text-xs">{inviteError}</p>
            )}
          </div>

          {/* Collaborators list */}
          <div className="space-y-1.5">
            {isLoading ? (
              <p className="text-muted-foreground text-xs">
                Loading collaborators...
              </p>
            ) : !collaborators || collaborators.length === 0 ? (
              <p className="text-muted-foreground text-xs">
                Not shared with anyone yet.
              </p>
            ) : (
              collaborators.map(collaborator => (
                <CollaboratorRow
                  key={collaborator.id}
                  collaborator={collaborator}
                  onRemove={() => handleRemove(collaborator.userId)}
                  isRemoving={removeCollaborator.isPending}
                />
              ))
            )}
          </div>

          <p className="text-muted-foreground border-border/60 border-t pt-2 text-[11px]">
            People with edit access can change this content but can never delete
            it or change its visibility.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
