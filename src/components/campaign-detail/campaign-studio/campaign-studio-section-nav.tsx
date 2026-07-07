import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { getVisibleCampaignStudioSections } from '@/lib/campaign-studio/sections';
import type { Campaign } from '@/lib/schemas/campaign';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

export function CampaignStudioSectionNav({
  campaign,
  activeTab,
  onNavigate,
}: {
  campaign: Campaign;
  activeTab: TabValue;
  onNavigate: (tab: TabValue) => void;
}) {
  const sections = getVisibleCampaignStudioSections(campaign);
  const index = sections.findIndex(s => s.id === activeTab);
  if (index < 0 || sections.length < 2) {
    return null;
  }

  const prev = sections[index - 1];
  const next = sections[index + 1];

  return (
    <div className="flex items-center gap-1">
      <SmartTooltip content={prev ? `Previous: ${prev.label}` : undefined}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1"
          disabled={!prev}
          onClick={() => prev && onNavigate(prev.id)}
        >
          <ChevronLeft className="size-3.5" />
          <span className="hidden max-w-[8rem] truncate sm:inline">
            {prev?.label ?? 'Prev'}
          </span>
        </Button>
      </SmartTooltip>
      <SmartTooltip content={next ? `Next: ${next.label}` : undefined}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1"
          disabled={!next}
          onClick={() => next && onNavigate(next.id)}
        >
          <span className="hidden max-w-[8rem] truncate sm:inline">
            {next?.label ?? 'Next'}
          </span>
          <ChevronRight className="size-3.5" />
        </Button>
      </SmartTooltip>
    </div>
  );
}
