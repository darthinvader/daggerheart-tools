import { Globe, Library, Link2, Lock, Zap } from 'lucide-react';
import { ModeTabs } from '@/components/shared/mode-tabs/mode-tabs';
import { cn } from '@/lib/utils';

// Source types for homebrew content
export type HomebrewSource = 'linked' | 'public' | 'private' | 'quicklist';

const SOURCES = [
  {
    value: 'linked' as const,
    label: 'Campaign',
    shortLabel: 'Campaign',
    icon: <Link2 className="size-4" />,
    description: 'Homebrew linked to your campaign',
  },
  {
    value: 'public' as const,
    label: 'Public',
    shortLabel: 'Public',
    icon: <Globe className="size-4" />,
    description: 'Community homebrew content',
  },
  {
    value: 'private' as const,
    label: 'My Homebrew',
    shortLabel: 'Mine',
    icon: <Lock className="size-4" />,
    description: 'Your private homebrew',
  },
  {
    value: 'quicklist' as const,
    label: 'Quicklist',
    shortLabel: 'Quick',
    icon: <Zap className="size-4" />,
    description: 'Your saved favorites',
  },
] as const;

interface HomebrewSourceTabsProps {
  activeSource: HomebrewSource;
  onSourceChange: (source: HomebrewSource) => void;
  hasCampaign?: boolean;
  className?: string;
  compact?: boolean;
}

export function HomebrewSourceTabs({
  activeSource,
  onSourceChange,
  hasCampaign = false,
  className,
  compact,
}: HomebrewSourceTabsProps) {
  const availableSources = hasCampaign
    ? SOURCES
    : SOURCES.filter(s => s.value !== 'linked');

  return (
    <div className={cn(compact ? 'min-w-0' : 'space-y-2', className)}>
      {!compact ? (
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Library className="size-4" />
          <span>Select homebrew source:</span>
        </div>
      ) : null}
      <ModeTabs
        modes={availableSources}
        activeMode={activeSource}
        onModeChange={onSourceChange}
        compact={compact}
        className={cn(compact && 'equipment-picker-mode-tabs')}
      />
    </div>
  );
}
