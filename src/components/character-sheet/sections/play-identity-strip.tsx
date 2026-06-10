import { User } from 'lucide-react';

import type { TabProps } from '@/components/demo/demo-types';
import { getCharacterIdentitySummary } from '@/lib/character-sheet/character-identity';
import { cn } from '@/lib/utils';

/** Read-only heritage + identity summary for play sections. */
export function PlayIdentityStrip({
  state,
  className,
}: TabProps & { className?: string }) {
  const identity = getCharacterIdentitySummary(state);
  const displayName = state.identity.name?.trim() || 'Unnamed character';
  const heritageParts = [
    identity.ancestryName,
    identity.communityName,
    identity.className,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <section
      className={cn('play-identity-strip', className)}
      aria-label="Character identity summary"
    >
      <div className="flex min-w-0 items-start gap-2">
        <User className="text-muted-foreground mt-0.5 size-4 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{displayName}</p>
          {heritageParts ? (
            <p className="play-identity-strip-heritage text-muted-foreground truncate text-xs">
              {heritageParts}
              {identity.subclassName ? ` · ${identity.subclassName}` : ''}
            </p>
          ) : (
            <p className="play-identity-strip-heritage text-muted-foreground text-xs">
              Heritage not set
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
