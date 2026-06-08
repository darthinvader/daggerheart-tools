import { User } from 'lucide-react';

import type { TabProps } from '@/components/demo/demo-types';
import { CharacterSectionLink } from '@/components/shared/character-section-link';
import { CHARACTER_BUILD_ZONES } from '@/lib/character-sheet/section-zones';
import { cn } from '@/lib/utils';

/** Read-only heritage + identity summary for play sections with deep links to Character build. */
export function PlayIdentityStrip({
  state,
  className,
}: TabProps & { className?: string }) {
  const className_ = state.classSelection?.className;
  const subclass = state.classSelection?.subclassName;
  const ancestry =
    state.ancestry?.mode === 'standard'
      ? state.ancestry.ancestry?.name
      : state.ancestry?.mode === 'mixed'
        ? state.ancestry.mixedAncestry?.name
        : state.ancestry?.mode === 'homebrew'
          ? state.ancestry.homebrew?.name
          : state.ancestry?.mode === 'custom'
            ? state.ancestry.custom?.name
            : undefined;
  const community =
    state.community?.mode === 'standard'
      ? state.community.community?.name
      : state.community?.mode === 'homebrew'
        ? state.community.homebrew?.name
        : undefined;
  const displayName = state.identity.name?.trim() || 'Unnamed character';

  const heritageParts = [ancestry, community, className_]
    .filter(Boolean)
    .join(' · ');

  return (
    <section
      className={cn('play-identity-strip', className)}
      aria-label="Character identity summary"
    >
      <div className="play-identity-strip-main">
        <div className="play-identity-strip-icon" aria-hidden>
          <User className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="play-identity-strip-name truncate">{displayName}</p>
          {heritageParts ? (
            <p className="play-identity-strip-heritage truncate">
              {heritageParts}
              {subclass ? ` · ${subclass}` : ''}
            </p>
          ) : (
            <p className="play-identity-strip-heritage text-muted-foreground">
              Heritage not set
            </p>
          )}
        </div>
      </div>
      <div className="play-identity-strip-actions">
        <CharacterSectionLink
          section="character"
          zoneId={CHARACTER_BUILD_ZONES.heritage}
          label="Class & heritage"
          variant="inline"
        />
        <CharacterSectionLink
          section="character"
          zoneId={CHARACTER_BUILD_ZONES.identity}
          label="Identity"
          variant="inline"
        />
      </div>
    </section>
  );
}
