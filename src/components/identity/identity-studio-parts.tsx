import { Link2, ScrollText, UserCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { IdentityStudioSubsection } from './identity-studio-panel-shell';

export const IDENTITY_STUDIO_META: Record<
  IdentityStudioSubsection,
  { title: string; blurb: string; Icon: LucideIcon }
> = {
  profile: {
    title: 'Profile',
    blurb: 'Name, pronouns, portrait, and calling',
    Icon: UserCircle,
  },
  background: {
    title: 'Background',
    blurb: 'Story answers and class starting item',
    Icon: ScrollText,
  },
  connections: {
    title: 'Connections',
    blurb: 'Party bonds and relationships',
    Icon: Link2,
  },
};

export function IdentityStudioHeader({
  subsection,
  minimal,
  flow,
  trailing,
}: {
  subsection: IdentityStudioSubsection;
  minimal?: boolean;
  flow?: boolean;
  trailing?: ReactNode;
}) {
  const meta = IDENTITY_STUDIO_META[subsection];
  const Icon = meta.Icon;

  return (
    <header
      className={cn(
        'identity-studio-header',
        minimal && 'identity-studio-header-min',
        flow && 'identity-studio-header-flow'
      )}
    >
      <div className="identity-studio-header-top">
        <Icon className="identity-studio-header-icon" aria-hidden />
        <div className="identity-studio-header-copy">
          <h3 className="identity-studio-header-title">{meta.title}</h3>
          {!minimal ? (
            <p className="identity-studio-header-blurb">{meta.blurb}</p>
          ) : null}
        </div>
        {trailing}
      </div>
    </header>
  );
}
