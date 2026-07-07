// GM Soundboard — Audio/Music Manager for ambient music and SFX
// Route: /gm/soundboard

import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { Music } from 'lucide-react';

import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import SoundboardPanel from '@/components/soundboard/soundboard-panel';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';

export const Route = createFileRoute('/gm/soundboard')({
  component: SoundboardPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

function SoundboardPage() {
  return (
    <GmWorkspacePage
      icon={Music}
      tone="pink"
      title="Soundboard"
      description="Ambient music, background tracks, and sound effects for your sessions. Add YouTube, SoundCloud, or direct links — nothing is uploaded to our servers."
      bodyClassName="!px-4 lg:!px-6"
    >
      <SoundboardPanel />
    </GmWorkspacePage>
  );
}
