/**
 * Homebrew Comments
 *
 * Displays and manages comments for a homebrew item.
 */
import { MessageSquare, Send, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { useAuth } from '@/components/providers';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  useAddHomebrewComment,
  useDeleteHomebrewComment,
  useHomebrewComments,
} from '@/features/homebrew/use-homebrew-query';
import { cn } from '@/lib/utils';

interface HomebrewCommentsProps {
  homebrewId: string;
}

function formatAuthorLabel(authorId: string, currentUserId?: string) {
  if (currentUserId && authorId === currentUserId) return 'You';
  return `User ${authorId.slice(0, 6)}`;
}

export function HomebrewComments({ homebrewId }: HomebrewCommentsProps) {
  const { user } = useAuth();
  const [draft, setDraft] = useState('');
  const { data: comments = [], isLoading } = useHomebrewComments(homebrewId);
  const addComment = useAddHomebrewComment();
  const deleteComment = useDeleteHomebrewComment();

  const canSubmit = useMemo(() => draft.trim().length > 0, [draft]);

  const handleSubmit = async () => {
    if (!canSubmit) return;
    await addComment.mutateAsync({ homebrewId, body: draft.trim() });
    setDraft('');
  };

  return (
    <section className="border-border/60 bg-muted/20 space-y-2.5 rounded-lg border p-3">
      <div className="flex items-center gap-1.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-slate-500/10 text-slate-600 dark:text-slate-400">
          <MessageSquare className="size-3.5" aria-hidden />
        </span>
        <h3 className="text-sm font-medium">Comments</h3>
        <span className="text-muted-foreground text-[11px] tabular-nums">
          {comments.length}
        </span>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-xs">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-muted-foreground text-xs">
          No comments yet. Start the discussion.
        </p>
      ) : (
        <div className="space-y-2">
          {comments.map(comment => {
            const isOwner = user?.id === comment.authorId;
            return (
              <div
                key={comment.id}
                className="bg-background/60 border-border/60 space-y-1 rounded-md border px-2.5 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-muted-foreground text-[11px] font-medium">
                    {formatAuthorLabel(comment.authorId, user?.id)}
                  </div>
                  {isOwner && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive h-6 w-6"
                      onClick={() =>
                        deleteComment.mutateAsync({
                          commentId: comment.id,
                          homebrewId,
                        })
                      }
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  )}
                </div>
                <p className="text-sm leading-relaxed">{comment.body}</p>
                <div className="text-muted-foreground text-[11px]">
                  {new Date(comment.createdAt).toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="space-y-2">
        <Textarea
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder={
            user ? 'Leave a comment...' : 'Sign in to leave a comment.'
          }
          rows={2}
          disabled={!user}
          className="resize-none text-sm"
        />
        <div className="flex justify-end">
          <Button
            type="button"
            size="sm"
            onClick={handleSubmit}
            disabled={!user || addComment.isPending || !canSubmit}
            className={cn('h-7 gap-1.5')}
          >
            <Send className="size-3" />
            {addComment.isPending ? 'Posting...' : 'Post Comment'}
          </Button>
        </div>
      </div>
    </section>
  );
}
