import { BookOpen, CalendarDays, ScrollText } from 'lucide-react';
import type { ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  BuildStudioBody,
  type BuildStudioMeta,
} from '@/components/shared/build-studio-parts';

export const NOTES_STUDIO_META = {
  sessions: {
    title: 'Session log',
    blurb: 'Track sessions played with this character',
    Icon: CalendarDays,
  },
  journal: {
    title: 'Journal',
    blurb: 'Personal journal entries',
    Icon: BookOpen,
  },
  campaign: {
    title: 'Campaign notes',
    blurb: 'Shared campaign context',
    Icon: ScrollText,
  },
} satisfies Record<string, BuildStudioMeta>;

export function NotesStudioBody({
  subsection,
  surface,
  children,
}: {
  subsection: keyof typeof NOTES_STUDIO_META;
  surface?: RestStudioSurface;
  children: ReactNode;
}) {
  return (
    <BuildStudioBody
      namespace="notes"
      surface={surface}
      meta={NOTES_STUDIO_META[subsection]}
    >
      {children}
    </BuildStudioBody>
  );
}
